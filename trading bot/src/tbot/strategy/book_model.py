"""Book models (TraderDen "Inner Circle Trader", Trade Setup chapter) on top of cyfer_open.

The book's checklist, in order (Model 1/3 "Classic 2022" and the Unicorn):

1. HTF POI is swept: previous-day / previous-week high or low (``require_htf``).
2. An internal level (Asia / London / prev-day) is swept and price closes back.
3. Market Structure Shift with Displacement that leaves an FVG.
4. Entry zone, by ``model``:
     fvg      Model 1: retest of the displacement FVG
     ote      Model 3: retrace into the 62-79% band of the displacement leg
     unicorn  Unicorn: Breaker Block overlapping the FVG
5. Entry only on the cheap side of the dealing range (``pd_filter``).
6. A liquidity target that pays at least ``min_target_rr`` (book: R:R > 1:2),
   otherwise no trade (``require_target``).

Session logic, clock, sweep and shift stages are inherited from ``cyfer_open``.
Nothing here is proven: judge it by ``scripts/research/book_model_lab.py``.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, ClassVar

from ..core.types import Bar, Side
from .base import BarContext, register
from .cyfer_open import CyferOpen, ny_naive


@register
class BookModel(CyferOpen):
    name = "book_model"

    defaults: ClassVar[dict[str, Any]] = {
        **CyferOpen.defaults,
        "levels": ["asia", "london", "pd", "pw"],
        "windows": [["02:00", "05:00"], ["09:30", "11:00"]],
        "model": "fvg",               # fvg | ote | unicorn
        "ote_lo": 0.62,
        "ote_hi": 0.79,
        "require_htf": False,         # day extreme must have taken PDH/PDL/PWH/PWL
        "require_target": True,
        "min_target_rr": 2.0,
        "require_fvg": False,         # the FVG is already required inside _find_zone
        "breaker_lookback": 12,
    }

    # ------------------------------------------------------------------ #

    def _build_map(self, ctx: BarContext) -> None:
        super()._build_map(ctx)
        if not self.levels or "pw" not in set(self.p("levels")):
            return
        bars, i = ctx.bars, ctx.i
        day = ny_naive(bars[i].ts).date()
        monday = day - timedelta(days=day.weekday())
        prev_monday = monday - timedelta(days=7)
        hi = lo = None
        for j in range(i, max(-1, i - 4500), -1):
            d = ny_naive(bars[j].ts).date()
            if d >= monday:
                continue
            if d < prev_monday:
                break
            hi = bars[j].high if hi is None else max(hi, bars[j].high)
            lo = bars[j].low if lo is None else min(lo, bars[j].low)
        if hi is not None:
            self.levels = {**self.levels, "pwh": hi, "pwl": lo}

    # ------------------------------------------------------------------ #

    def _day_extreme(self, ctx: BarContext, high: bool) -> float | None:
        out = None
        for j in range(ctx.i, max(-1, ctx.i - 300), -1):
            n = ny_naive(ctx.bars[j].ts)
            if n.date() != self.day:
                break
            v = ctx.bars[j].high if high else ctx.bars[j].low
            out = v if out is None else (max(out, v) if high else min(out, v))
        return out

    def _htf_taken(self, ctx: BarContext) -> bool:
        short = self.side is Side.SHORT
        names = ("pdh", "pwh") if short else ("pdl", "pwl")
        ext = self._day_extreme(ctx, short)
        if ext is None:
            return False
        return any(n in self.levels and ((ext > self.levels[n]) if short else (ext < self.levels[n]))
                   for n in names)

    def _find_zone(self, ctx: BarContext):
        bars, i = ctx.bars, ctx.i
        short = self.side is Side.SHORT
        if self.p("require_htf") and not self._htf_taken(ctx):
            return None
        fvg = None
        for k in range(i - 1, self.extreme_i - 1, -1):
            a, c = bars[k - 1], bars[k + 1]
            if short and a.low > c.high:
                fvg = (c.high, a.low)
                break
            if not short and a.high < c.low:
                fvg = (a.high, c.low)
                break
        if fvg is None:
            return None
        model = self.p("model")
        if model == "fvg":
            return fvg, "fvg"

        if model == "ote":
            seg = bars[self.extreme_i:i + 1]
            if short:
                far = min(b.low for b in seg)
                leg = self.extreme - far
                band = (far + leg * float(self.p("ote_lo")), far + leg * float(self.p("ote_hi")))
            else:
                far = max(b.high for b in seg)
                leg = far - self.extreme
                band = (far - leg * float(self.p("ote_hi")), far - leg * float(self.p("ote_lo")))
            if leg <= 0:
                return None
            return band, "ote"

        if model == "unicorn":
            br = self._breaker(ctx)
            if br is None:
                return None
            lo, hi = max(br[0], fvg[0]), min(br[1], fvg[1])
            if lo >= hi:
                return None
            return (lo, hi), "unicorn"
        return None

    def _breaker(self, ctx: BarContext) -> tuple[float, float] | None:
        """Failed order block: last opposite-colour candle before the sweep extreme.

        Short: the last bullish candle before the high that got swept (its body
        is now resistance after the shift). Long: mirror.
        """
        bars = ctx.bars
        short = self.side is Side.SHORT
        lo_i = max(0, self.extreme_i - int(self.p("breaker_lookback")))
        for k in range(self.extreme_i - 1, lo_i - 1, -1):
            b: Bar = bars[k]
            if short and b.is_bullish:
                return (b.open, b.close)
            if not short and b.is_bearish:
                return (b.close, b.open)
        return None

    # Book: buy in discount, sell in premium of the dealing range (prev day).
    def _enter(self, ctx: BarContext, why: str):
        return super()._enter(ctx, why)
