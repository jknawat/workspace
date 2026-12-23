"""cyfer_open on 1-minute bars with many trades/day and high R:R (1:3 .. 1:5).

Needs data/long/USTECm_M1.csv (export_bars; the terminal serves ~100k M1 bars = ~3.5 months).
"""
import sys
from datetime import datetime, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

U = timezone.utc
P1 = (datetime(2026, 9, 14, tzinfo=U), datetime(2026, 11, 1, tzinfo=U))
P2 = (datetime(2026, 11, 1, tzinfo=U), datetime(2026, 12, 24, tzinfo=U))
SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
W = {"windows": [["02:00", "05:00"], ["09:30", "11:00"]]}
NOEXIT = {"exits": {"partial_tp": None, "break_even": None}}
SCALED = {"reclaim_bars": 10, "mss_lookback": 20, "mss_max_bars": 30, "retest_max_bars": 30}


def v(over_params=None, be=False, **extra):
    o = c.cyfer({**W, **(over_params or {})}, **SESS, **extra)
    o["exits"] = {"partial_tp": None, "break_even": ({"trigger_r": 1.0, "offset_r": 0.0} if be else None)}
    o["engine"] = None
    return o


ROLL = {"mode": "rolling", "bias_mode": "none", "window_start": "00:00", "window_end": "23:59"}
ALL = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}


def r(rr, hours, ex, mx, **p):
    o = c.cyfer({**ROLL, "tp_mode": "rr", "tp_rr": rr, "roll_hours": hours, "roll_exclude_hours": ex,
                 "max_trades_per_day": mx, **SCALED, **p}, **ALL)
    o["exits"] = {"partial_tp": None, "break_even": None}
    return o


V = {
    "roll 2h/15m rr3 max10": r(3.0, 2.0, 0.25, 10),
    "roll 2h/15m rr5 max10": r(5.0, 2.0, 0.25, 10),
    "roll 4h/30m rr3 max10": r(3.0, 4.0, 0.5, 10),
    "roll 4h/30m rr5 max10": r(5.0, 4.0, 0.5, 10),
    "roll 1h/10m rr3 max10": r(3.0, 1.0, 1/6, 10),
    "M1 rr3 max5 (sessions)": v({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 5}),
}
_OLD = {
    "M5 live (ref, M5 bars)": None,
    "M1 rr2 max1": v({"tp_mode": "rr", "tp_rr": 2.0}),
    "M1 rr3 max1": v({"tp_mode": "rr", "tp_rr": 3.0}),
    "M1 rr3 max5": v({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 5}),
    "M1 rr5 max5": v({"tp_mode": "rr", "tp_rr": 5.0, "max_trades_per_day": 5}),
    "M1 rr3 max5 +BE1R": v({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 5}, be=True),
    "M1 rr3 max5 scaled": v({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 5, **SCALED}),
    "M1 rr5 max5 scaled": v({"tp_mode": "rr", "tp_rr": 5.0, "max_trades_per_day": 5, **SCALED}),
    "M1 liq>=3R max5 scaled": v({"tp_mode": "liquidity", "min_target_rr": 3.0, "max_trades_per_day": 5, **SCALED}),
}


def jobs():
    out = []
    for label, o in V.items():
        for name, per in (("P1", P1), ("P2", P2)):
            if o is None:
                continue
            body = {"symbols": {"USTECm": {"over": {k: x for k, x in o.items() if k != "engine"}}},
                    "engine": {"timeframe": "M1"}}
            out.append({**body, "label": label, "period": per, "tag": name})
    return out


if __name__ == "__main__":
    js = jobs()
    res = lab.run_all(js)
    by = {}
    for j, r in zip(js, res):
        by.setdefault(j["label"], []).append((j["tag"], r))
    print(f"{'variant':<28}" + "".join(f"| {t} trd    net   pf  win% " for t in ("P1", "P2")) + "|  all  trd  mean     t")
    for label, rows in by.items():
        line, pn = f"{label:<28}", []
        for tag, r in rows:
            line += f"| {r['trades']:>6} {r['net']:>+6.0f} {r['pf']:>4.2f} {r['win']:>4.0f} "
            pn += r["pnls"].get("USTECm", [])
        m, t = lab.t_stat(pn)
        print(line + f"| {len(pn):>5} {m:+6.2f} {t:+5.2f}")
