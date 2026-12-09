"""cyfer_open: New York clock and the sweep -> shift -> retest sequence."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from tbot.config.models import SessionConfig, SymbolConfig
from tbot.core.types import Bar, Side, SymbolSpec
from tbot.strategy import create
from tbot.strategy.base import BarContext
from tbot.strategy.cyfer_open import ny_naive, ny_offset

UTC = timezone.utc
SPEC = SymbolSpec(name="NAS", digits=2, point=0.01, tick_size=0.01, tick_value=0.01,
                  volume_min=0.05, volume_step=0.01, volume_max=500.0, contract_size=1.0)


def test_ny_offset_follows_us_dst_rule():
    assert ny_offset(datetime(2026, 1, 15, 12, tzinfo=UTC)) == timedelta(hours=-5)
    assert ny_offset(datetime(2026, 7, 1, 12, tzinfo=UTC)) == timedelta(hours=-4)
    # 2026: DST starts Sun 8 Mar 07:00 UTC and ends Sun 1 Nov 06:00 UTC
    assert ny_offset(datetime(2026, 3, 8, 6, 55, tzinfo=UTC)) == timedelta(hours=-5)
    assert ny_offset(datetime(2026, 3, 8, 7, 0, tzinfo=UTC)) == timedelta(hours=-4)
    assert ny_offset(datetime(2026, 11, 1, 5, 55, tzinfo=UTC)) == timedelta(hours=-4)
    assert ny_offset(datetime(2026, 11, 1, 6, 0, tzinfo=UTC)) == timedelta(hours=-5)


def test_930_new_york_is_1430_utc_in_winter_and_1330_in_summer():
    assert ny_naive(datetime(2026, 1, 14, 14, 30, tzinfo=UTC)).strftime("%H:%M") == "09:30"
    assert ny_naive(datetime(2026, 7, 14, 13, 30, tzinfo=UTC)).strftime("%H:%M") == "09:30"


def _cfg(params=None) -> SymbolConfig:
    return SymbolConfig(symbol="NAS", strategy="cyfer_open", weight=1.0,
                        sides=("LONG", "SHORT"), params=params or {}, filters={},
                        session=SessionConfig())


def _flat_history() -> list[Bar]:
    """Three flat days of M5 bars ending just before the 09:30 NY open (14:30 UTC)."""
    t, end, out = datetime(2026, 1, 12, tzinfo=UTC), datetime(2026, 1, 14, 14, 30, tzinfo=UTC), []
    while t < end:
        out.append(Bar(t, 100.0, 100.2, 99.8, 100.0))
        t += timedelta(minutes=5)
    return out


def _run(bars, cfg):
    s = create(cfg, SPEC)
    ind = s.compute(bars)
    sigs = []
    for i in range(len(bars)):
        sig = s.on_bar(BarContext(cfg=cfg, spec=SPEC, bars=bars, i=i, ind=ind))
        if sig:
            sigs.append((i, sig))
    return s, sigs


def _open(bars, *rows):
    t = bars[-1].ts + timedelta(minutes=5)
    for o, h, l, c in rows:
        bars.append(Bar(t, o, h, l, c))
        t += timedelta(minutes=5)
    return bars


def test_sweep_shift_retest_gives_one_short_with_stop_above_the_sweep():
    bars = _open(
        _flat_history(),
        (100.1, 100.5, 100.0, 100.1),   # 09:30 pierces every high at 100.2, closes back inside
        (100.1, 100.1, 99.85, 99.9),    # displacement down
        (99.9, 99.95, 99.5, 99.6),      # closes under the 99.8 swing -> market shift, FVG 99.95-100.0
        (99.9, 100.0, 99.6, 99.75),      # taps the gap, closes bearish below it -> entry
    )
    _, sigs = _run(bars, _cfg())
    assert len(sigs) == 1
    i, sig = sigs[0]
    assert i == len(bars) - 1
    assert sig.side is Side.SHORT
    assert sig.sl > sig.price > sig.tp
    assert sig.sl > 100.5                       # beyond the swept extreme
    assert sig.meta["zone_kind"] == "fvg"


def test_breakout_that_never_closes_back_inside_is_not_a_sweep():
    bars = _open(_flat_history(), *[(100.4, 100.6, 100.4, 100.5)] * 6)
    _, sigs = _run(bars, _cfg())
    assert sigs == []


def test_nothing_fires_outside_the_window():
    # the same pattern one hour after the window closes
    hist = _flat_history()
    hist += [Bar(hist[-1].ts + timedelta(minutes=5 * (k + 1)), 100.0, 100.2, 99.8, 100.0) for k in range(100)]
    bars = _open(hist, (100.1, 100.5, 100.0, 100.1), (100.1, 100.1, 99.85, 99.9),
                 (99.9, 99.95, 99.5, 99.6), (99.9, 100.0, 99.6, 99.75))
    _, sigs = _run(bars, _cfg())
    assert sigs == []


def test_one_trade_per_day():
    bars = _open(
        _flat_history(),
        (100.1, 100.5, 100.0, 100.1), (100.1, 100.1, 99.85, 99.9),
        (99.9, 99.95, 99.5, 99.6), (99.9, 100.0, 99.6, 99.75),
        # a second identical-looking sweep later in the window
        (99.8, 99.9, 99.7, 99.8), (99.8, 100.6, 99.8, 100.0),
        (100.0, 100.0, 99.4, 99.5), (99.5, 99.6, 99.0, 99.1),
    )
    _, sigs = _run(bars, _cfg())
    assert len(sigs) <= 1
