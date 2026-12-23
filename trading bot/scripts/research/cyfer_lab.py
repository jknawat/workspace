"""Backtest the course-based ``cyfer_open`` strategy on real bars.

Run:  .venv\\Scripts\\python.exe scripts/research/cyfer_lab.py
Needs data/long (see lab.py).  Nothing here touches config, journal or logs.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab  # noqa: E402

OLD_PARAMS = [
    "zone_concepts", "zone_states", "zone_tolerance_points", "zone_max_age_minutes",
    "zone_min_strength", "require_bias", "bias_concepts", "confirmation", "confirm_max_bars",
    "atr_period", "sl_buffer_atr", "min_sl_atr", "max_sl_atr", "target", "tp_rr",
    "cooldown_bars", "one_entry_per_zone",
]


def cyfer(params: dict | None = None, **extra) -> dict:
    """Override that turns the ustec symbol file into a cyfer_open one."""
    over = {
        "strategy": "cyfer_open",
        "params": {**{k: None for k in OLD_PARAMS}, **(params or {})},
        "filters": {"ict_snapshot": None, "ict_killzone": None, "ict_premium_discount": None},
    }
    over.update(extra)
    return over


VARIANTS = {
    "base (retest, london bias)": cyfer(),
    "no bias": cyfer({"bias_mode": "none"}),
    "bias strict (no neutral)": cyfer({"neutral_ok": False}),
    "mss_close entry": cyfer({"entry_mode": "mss_close"}),
    "tp fixed 2R": cyfer({"tp_mode": "rr", "tp_rr": 2.0}),
    "fvg only": cyfer({"zone": "fvg"}),
    "macro only 9:50-10:20": cyfer({"window_start": "09:50", "window_end": "10:20"}),
    "no london level": cyfer({"levels": ["asia", "pd"]}),
}

if __name__ == "__main__":
    jobs = lab.grid({k: {"symbols": {"USTECm": {"over": v}}} for k, v in VARIANTS.items()})
    res = lab.run_all(jobs)
    lab.show(res)
    print()
    for label in VARIANTS:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        mean, t = lab.t_stat(pn)
        print(f"{label:<32} trades {len(pn):>4}  mean {mean:+7.2f}  t {t:+5.2f}")


ALLDAY = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
ROLL = {"mode": "rolling", "window_start": "00:00", "window_end": "23:59", "bias_mode": "none"}
ROLL_VARIANTS = {
    "sessions (current)": cyfer(),
    "24h rolling 8h/1h, max1": cyfer({**ROLL}, **ALLDAY),
    "24h rolling 8h/1h, max3": cyfer({**ROLL, "max_trades_per_day": 3}, **ALLDAY),
    "24h rolling 4h/1h, max3": cyfer({**ROLL, "roll_hours": 4.0, "max_trades_per_day": 3}, **ALLDAY),
    "24h rolling 12h/2h, max3": cyfer({**ROLL, "roll_hours": 12.0, "roll_exclude_hours": 2.0, "max_trades_per_day": 3}, **ALLDAY),
}
