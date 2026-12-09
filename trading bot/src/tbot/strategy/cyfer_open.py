"""CYFER "9:30 open" model: session liquidity sweep -> Market Shift -> FVG retest.

Source: the ten-video CYFER ICT course (notes in ``ICT course notes/``), mainly
"Bias 9:30" (Ep.7), Macro Time (Ep.5-6), Market Shift / FVG (Ep.3) and the
session-sweep rules (Silver Bullet checklist, Ep.6).

Unlike ``ict_confluence`` this needs **no MT5 snapshot**. Everything is computed
from the bars themselves, so it runs in backtest, paper and live identically.

One trading day, in New York time::

    20:00-00:00   Asia range
    02:00-05:00   London range
    prev day      PDH / PDL
    09:25         read the map: did London already sweep Asia? -> bias
    09:30-11:00   SCANNING  a bar trades beyond a session level, then closes back
                            inside it                               -> SWEPT
                  SWEPT     a close beyond the last short-term swing that led
                            into the sweep (Market Shift)           -> SHIFTED
                  SHIFTED   price retraces into the displacement FVG (or the
                            last opposing candle body, "Reject Box") and closes
                            back in the trade direction            -> ENTRY

Stop goes beyond the swept extreme; target is the nearest opposite session
liquidity that pays at least ``min_target_rr``, else a fixed R multiple. One
trade per day by default -- the course's own rule is "if it isn't clear, skip".

Everything the instructor said that cannot be tested here (win rates, the
"~90%" claims) is deliberately not encoded. Judge this by the backtest.
"""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, ClassVar

from ..core.indicators import Series, atr
from ..core.types import Bar, Phase, Side, Signal
from .base import BarContext, Strategy, register
from .filters import build_chain


# --------------------------------------------------------------------------- #
# New York clock without a tz database (Windows Python ships none)
# --------------------------------------------------------------------------- #


def _nth_sunday(year: int, month: int, n: int) -> date:
    first = date(year, month, 1)
    first_sunday = first + timedelta(days=(6 - first.weekday()) % 7)
    return first_sunday + timedelta(weeks=n - 1)


def ny_offset(ts_utc: datetime) -> timedelta:
    """UTC offset of New York at ``ts_utc``: -4h in US daylight time, else -5h.

    US rule: DST starts the 2nd Sunday of March at 02:00 local (07:00 UTC) and
    ends the 1st Sunday of November at 02:00 local (06:00 UTC).
    """
    y = ts_utc.year
    start = datetime.combine(_nth_sunday(y, 3, 2), datetime.min.time(), timezone.utc) + timedelta(hours=7)
    end = datetime.combine(_nth_sunday(y, 11, 1), datetime.min.time(), timezone.utc) + timedelta(hours=6)
    return timedelta(hours=-4) if start <= ts_utc < end else timedelta(hours=-5)


def ny_naive(ts_utc: datetime) -> datetime:
    """New York wall-clock time as a naive datetime."""
    return (ts_utc + ny_offset(ts_utc)).replace(tzinfo=None)


def _minutes(hhmm: str) -> int:
    h, m = str(hhmm).split(":")
    return int(h) * 60 + int(m)


# --------------------------------------------------------------------------- #


@register
class CyferOpen(Strategy):
    name = "cyfer_open"

    defaults: ClassVar[dict[str, Any]] = {
        # sessions, New York time "HH:MM"
        "asia_start": "20:00",
        "asia_end": "00:00",
        "london_start": "02:00",
        "london_end": "05:00",
        # the only time a sweep may arm and an entry may fire
        "window_start": "09:30",
        "window_end": "11:00",
        # which levels count as liquidity
        "levels": ["asia", "london", "pd"],
        # bias: if London already swept exactly one side of Asia, only trade
        # the reversal of it. "none" ignores bias.
        "bias_mode": "london_sweep",
        "neutral_ok": True,           # trade when bias is unclear
        # sweep
        "reclaim_bars": 3,            # must close back inside within this many bars
        # market shift
        "mss_lookback": 6,            # swing = extreme of this many bars before the sweep
        "mss_max_bars": 12,
        # entry
        "entry_mode": "retest",       # retest | mss_close
        "retest_max_bars": 12,
        "zone": "fvg_or_box",         # fvg | box | fvg_or_box
        # risk
        "atr_period": 14,
        "sl_buffer_atr": 0.25,
        "min_sl_atr": 0.4,
        "max_sl_atr": 6.0,
        "tp_mode": "liquidity",       # liquidity | rr
        "min_target_rr": 1.5,
        "tp_rr": 2.0,
        "max_trades_per_day": 1,
    }

    def __init__(self, cfg, spec) -> None:
        super().__init__(cfg, spec)
        self.filters = build_chain(cfg.filters, min_votes=getattr(cfg, "min_votes", 0))
        self.transitions: list[dict[str, Any]] = []
        self._ws = _minutes(self.p("window_start"))
        self._we = _minutes(self.p("window_end"))
        self.reset()

    # ------------------------------------------------------------------ #

    def reset(self) -> None:
        self.day: date | None = None
        self.levels: dict[str, float] = {}
        self.bias: Side | None = None
        self.trades_today = 0
        self.phase: Phase = Phase.SCANNING
        self.stage = "scan"            # scan | swept | shifted
        self.side: Side | None = None
        self.sweep_level: float | None = None
        self.sweep_name: str = ""
        self.extreme: float | None = None
        self.extreme_i: int = -1
        self.sweep_started_i: int = -1
        self.mss_level: float | None = None
        self.swept_at: int = -1
        self.shifted_at: int = -1
        self.zone: tuple[float, float] | None = None
        self.zone_kind = ""
        self.last_reject = ""

    @property
    def warmup(self) -> int:
        return max(int(self.p("atr_period")), 30) + 2

    def compute(self, bars: list[Bar]) -> dict[str, Series]:
        return {"atr": atr(bars, int(self.p("atr_period")))}

    def state_summary(self) -> dict[str, Any]:
        return {
            "day": str(self.day),
            "stage": self.stage,
            "bias": self.bias.value if self.bias else None,
            "levels": {k: round(v, 2) for k, v in self.levels.items()},
            "trades_today": self.trades_today,
            "last_reject": self.last_reject,
        }

    # ------------------------------------------------------------------ #
    # Daily map
    # ------------------------------------------------------------------ #

    def _build_map(self, ctx: BarContext) -> None:
        """Asia / London / previous-day extremes from bars before the open."""
        bars, i = ctx.bars, ctx.i
        day = ny_naive(bars[i].ts).date()
        a0 = datetime.combine(day - timedelta(days=1), datetime.min.time()) + timedelta(
            minutes=_minutes(self.p("asia_start")))
        a1 = datetime.combine(day, datetime.min.time()) + timedelta(minutes=_minutes(self.p("asia_end")))
        l0 = datetime.combine(day, datetime.min.time()) + timedelta(minutes=_minutes(self.p("london_start")))
        l1 = datetime.combine(day, datetime.min.time()) + timedelta(minutes=_minutes(self.p("london_end")))
        open_ = datetime.combine(day, datetime.min.time()) + timedelta(minutes=self._ws)

        asia: list[Bar] = []
        london: list[Bar] = []
        pre: list[Bar] = []                       # London start -> window open
        by_day: dict[date, list[Bar]] = {}
        for j in range(i, max(-1, i - 900), -1):
            n = ny_naive(bars[j].ts)
            if n < a0 - timedelta(days=4):
                break
            if n >= open_ and n.date() == day:
                continue
            if a0 <= n < a1:
                asia.append(bars[j])
            if l0 <= n < l1:
                london.append(bars[j])
            if l0 <= n < open_:
                pre.append(bars[j])
            if n.date() < day:
                by_day.setdefault(n.date(), []).append(bars[j])

        lv: dict[str, float] = {}
        want = set(self.p("levels"))
        if "asia" in want and asia:
            lv["asia_hi"], lv["asia_lo"] = max(b.high for b in asia), min(b.low for b in asia)
        if "london" in want and london:
            lv["london_hi"], lv["london_lo"] = max(b.high for b in london), min(b.low for b in london)
        if "pd" in want:
            full = [d for d, bs in by_day.items() if len(bs) >= 50]
            if full:
                pdb = by_day[max(full)]
                lv["pdh"], lv["pdl"] = max(b.high for b in pdb), min(b.low for b in pdb)

        # Bias: did the pre-open session already sweep one side of Asia?
        bias: Side | None = None
        if self.p("bias_mode") == "london_sweep" and asia and pre:
            hi_swept = max(b.high for b in pre) > max(b.high for b in asia)
            lo_swept = min(b.low for b in pre) < min(b.low for b in asia)
            if hi_swept and not lo_swept:
                bias = Side.SHORT
            elif lo_swept and not hi_swept:
                bias = Side.LONG

        self.day, self.levels, self.bias = day, lv, bias
        self.trades_today = 0
        self._to_scan(ctx, "new day")

    # ------------------------------------------------------------------ #
    # Bar handling
    # ------------------------------------------------------------------ #

    def on_bar(self, ctx: BarContext) -> Signal | None:
        if ctx.i < self.warmup or not ctx.ready("atr"):
            return None

        n = ny_naive(ctx.bar.ts)
        mins = n.hour * 60 + n.minute
        if mins < self._ws or mins >= self._we:
            # Outside the window: nothing armed survives past it.
            if self.stage != "scan":
                self._to_scan(ctx, "window closed")
            return None

        if self.day != n.date():
            self._build_map(ctx)
        if not self.levels or self.trades_today >= int(self.p("max_trades_per_day")):
            return None

        if self.stage == "scan":
            self._look_for_sweep(ctx)
        elif self.stage == "swept":
            self._look_for_shift(ctx)
        if self.stage == "shifted":
            return self._look_for_entry(ctx)
        return None

    # -- stage 1: sweep ------------------------------------------------ #

    def _look_for_sweep(self, ctx: BarContext) -> None:
        bar, i = ctx.bar, ctx.i
        # An open candidate: a level was pierced; it only counts as a sweep if
        # price closes back inside within reclaim_bars. Otherwise it was a
        # breakout, not a grab, and the course does not trade it.
        if self.side is not None and self.sweep_level is not None:
            if self.side is Side.SHORT:
                self.extreme = max(self.extreme or bar.high, bar.high)
                if self.extreme == bar.high:
                    self.extreme_i = i
                reclaimed = bar.close < self.sweep_level
            else:
                self.extreme = min(self.extreme or bar.low, bar.low)
                if self.extreme == bar.low:
                    self.extreme_i = i
                reclaimed = bar.close > self.sweep_level
            if reclaimed:
                self.stage, self.swept_at = "swept", i
                self._set_mss_level(ctx)
                self._log(ctx, "swept", level=self.sweep_name, extreme=self.extreme)
            elif i - self.sweep_started_i >= int(self.p("reclaim_bars")):
                self._to_scan(ctx, "breakout, not sweep")
            return

        for name, level in self.levels.items():
            high_side = name.endswith(("hi", "h"))
            side = Side.SHORT if high_side else Side.LONG
            if Side(side) not in self.sides:
                continue
            if self.bias is not None and side is not self.bias:
                continue
            if self.bias is None and not self.p("neutral_ok") and self.p("bias_mode") != "none":
                continue
            pierced = bar.high > level if high_side else bar.low < level
            if not pierced:
                continue
            # The bar must also not have been beyond the level before: a level
            # already taken earlier today is spent liquidity.
            if self._level_taken(ctx, level, high_side):
                continue
            self.side, self.sweep_level, self.sweep_name = side, level, name
            self.sweep_started_i = i
            self.extreme = bar.high if high_side else bar.low
            self.extreme_i = i
            if (bar.close < level) if high_side else (bar.close > level):
                self.stage, self.swept_at = "swept", i
                self._set_mss_level(ctx)
                self._log(ctx, "swept", level=name, extreme=self.extreme)
            return

    def _level_taken(self, ctx: BarContext, level: float, high_side: bool) -> bool:
        """Was ``level`` already traded through earlier in today's window?"""
        bars = ctx.bars
        for j in range(ctx.i - 1, max(-1, ctx.i - 60), -1):
            n = ny_naive(bars[j].ts)
            if n.date() != self.day or n.hour * 60 + n.minute < self._ws:
                break
            if (bars[j].high > level) if high_side else (bars[j].low < level):
                return True
        return False

    def _set_mss_level(self, ctx: BarContext) -> None:
        """The short-term swing whose break proves the shift."""
        k = int(self.p("mss_lookback"))
        lo = max(0, self.extreme_i - k)
        seg = ctx.bars[lo:self.extreme_i] or [ctx.bars[self.extreme_i]]
        self.mss_level = min(b.low for b in seg) if self.side is Side.SHORT else max(b.high for b in seg)

    # -- stage 2: market shift ----------------------------------------- #

    def _look_for_shift(self, ctx: BarContext) -> None:
        bar, i = ctx.bar, ctx.i
        assert self.side is not None and self.mss_level is not None and self.extreme is not None
        if i - self.swept_at > int(self.p("mss_max_bars")):
            self._to_scan(ctx, "no market shift in time")
            return
        # keep tracking a fresh extreme until the shift happens
        if self.side is Side.SHORT and bar.high > self.extreme:
            self.extreme, self.extreme_i = bar.high, i
        elif self.side is Side.LONG and bar.low < self.extreme:
            self.extreme, self.extreme_i = bar.low, i
        shifted = bar.close < self.mss_level if self.side is Side.SHORT else bar.close > self.mss_level
        if not shifted:
            return
        zone = self._find_zone(ctx)
        if zone is None:
            self._to_scan(ctx, "shift but no FVG/box")
            return
        self.zone, self.zone_kind = zone
        self.stage, self.shifted_at = "shifted", i
        self._log(ctx, "shifted", zone=self.zone, kind=self.zone_kind)

    def _find_zone(self, ctx: BarContext) -> tuple[tuple[float, float], str] | None:
        bars, i = ctx.bars, ctx.i
        want = self.p("zone")
        short = self.side is Side.SHORT
        if want in ("fvg", "fvg_or_box"):
            for k in range(i - 1, self.extreme_i - 1, -1):
                a, c = bars[k - 1], bars[k + 1]
                if short and a.low > c.high:
                    return (c.high, a.low), "fvg"
                if not short and a.high < c.low:
                    return (a.high, c.low), "fvg"
        if want in ("box", "fvg_or_box"):
            for k in range(i - 1, self.extreme_i - 1, -1):
                b = bars[k]
                if short and b.is_bullish:
                    return (b.open, b.close), "box"
                if not short and b.is_bearish:
                    return (b.close, b.open), "box"
        return None

    # -- stage 3: entry ------------------------------------------------ #

    def _look_for_entry(self, ctx: BarContext) -> Signal | None:
        bar, i = ctx.bar, ctx.i
        assert self.side is not None and self.zone is not None and self.extreme is not None
        short = self.side is Side.SHORT
        lo, hi = self.zone

        if self.p("entry_mode") == "mss_close" and i == self.shifted_at:
            return self._enter(ctx, "market shift close")

        if i == self.shifted_at:
            return None
        if i - self.shifted_at > int(self.p("retest_max_bars")):
            self._to_scan(ctx, "no retest in time")
            return None
        # sweep extreme taken again => the idea failed
        if (short and bar.close > self.extreme) or (not short and bar.close < self.extreme):
            self._to_scan(ctx, "swept extreme broken")
            return None

        tapped = bar.high >= lo if short else bar.low <= hi
        held = bar.close < hi if short else bar.close > lo
        confirm = bar.is_bearish if short else bar.is_bullish
        if tapped and held and confirm:
            return self._enter(ctx, f"{self.zone_kind} retest")
        return None

    def _enter(self, ctx: BarContext, why: str) -> Signal | None:
        assert self.side is not None and self.extreme is not None
        side, a, entry = self.side, ctx.require("atr"), ctx.bar.close
        buf = float(self.p("sl_buffer_atr")) * a
        sl = self.extreme + buf if side is Side.SHORT else self.extreme - buf
        risk = abs(entry - sl)
        if risk < float(self.p("min_sl_atr")) * a or risk > float(self.p("max_sl_atr")) * a:
            self.last_reject = f"stop {risk / a:.2f} ATR out of bounds"
            self._to_scan(ctx, self.last_reject)
            return None

        tp, kind = self._target(side, entry, risk)
        self.trades_today += 1
        sig = Signal(
            symbol=ctx.symbol,
            side=side,
            ts=ctx.now,
            price=round(entry, self.spec.digits),
            sl=round(sl, self.spec.digits),
            tp=round(tp, self.spec.digits),
            strategy=self.name,
            reason=f"swept {self.sweep_name}, shift, {why}",
            meta={
                "atr": a, "sweep": self.sweep_name, "sweep_level": self.sweep_level,
                "extreme": self.extreme, "zone": self.zone, "zone_kind": self.zone_kind,
                "bias": self.bias.value if self.bias else None, "target": kind,
                "bar_index": ctx.i,
            },
        )
        self._log(ctx, "entry", side=side.value, why=why)
        self._to_scan(ctx, "entered")
        return sig

    def _target(self, side: Side, entry: float, risk: float) -> tuple[float, str]:
        rr = entry + float(self.p("tp_rr")) * risk * side.sign
        if self.p("tp_mode") != "liquidity":
            return rr, "rr"
        need = float(self.p("min_target_rr")) * risk
        ahead = [v for v in self.levels.values() if (v - entry) * side.sign >= need]
        if not ahead:
            return rr, "rr (no liquidity ahead)"
        return (min(ahead) if side is Side.LONG else max(ahead)), "liquidity"

    # ------------------------------------------------------------------ #

    def _to_scan(self, ctx: BarContext, reason: str) -> None:
        keep = (self.day, self.levels, self.bias, self.trades_today, self.last_reject)
        self.reset()
        self.day, self.levels, self.bias, self.trades_today, self.last_reject = keep
        self._log(ctx, "scan", reason=reason)

    def _log(self, ctx: BarContext, event: str, **fields: Any) -> None:
        self.transitions.append({"i": ctx.i, "ts": ctx.now.isoformat(), "event": event, **fields})
        if len(self.transitions) > 2000:
            del self.transitions[:1000]
