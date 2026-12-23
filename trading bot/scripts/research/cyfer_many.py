"""How many trades/day can cyfer_open give on M5, and at what quality?"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
W = [["02:00", "05:00"], ["09:30", "11:00"]]
NOEX = {"partial_tp": None, "break_even": None}


def s(**p):
    o = c.cyfer({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 10, **p}, **SESS)
    o["exits"] = dict(NOEX)
    return o


V = {
    "NY+London rr3 max10": s(windows=W),
    "all-day sessions rr3 max10": s(windows=[["00:00", "23:59"]]),
    "wide 02-16 rr3 max10": s(windows=[["02:00", "16:00"]]),
    "wide 02-16 rr3 max10 no pd/london lvl": s(windows=[["02:00", "16:00"]], levels=["asia"]),
    "rolling 4h/1h rr3 max10": s(mode="rolling", bias_mode="none", window_start="00:00", window_end="23:59", roll_hours=4.0),
    "rolling 2h/30m rr3 max10": s(mode="rolling", bias_mode="none", window_start="00:00", window_end="23:59", roll_hours=2.0, roll_exclude_hours=0.5),
}
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": o}}} for k, o in V.items()}))
    lab.show(res)
    print()
    days = 17 * 21
    for label in V:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        w = sum(1 for x in pn if x > 0)
        print(f"{label:<40} trades {len(pn):>4} (~{len(pn)/days:.2f}/day) win {w/max(1,len(pn))*100:3.0f}% mean {m:+7.2f} t {t:+5.2f}")
