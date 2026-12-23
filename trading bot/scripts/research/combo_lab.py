"""cyfer_open + book_model together (M5, USTECm).  Run: .venv\\Scripts\\python.exe scripts/research/combo_lab.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
W = [["02:00", "05:00"], ["09:30", "11:00"]]
NOEX = {"partial_tp": None, "break_even": None}


def combo(a=None, b=None, mx=3, exits=True):
    o = c.cyfer({"a": {"windows": W, **(a or {})}, "b": {"windows": W, **(b or {})}, "max_trades_per_day": mx, "windows": None}, **SESS)
    o["strategy"] = "combo"
    if not exits:
        o["exits"] = dict(NOEX)
    return o


def single(rr=None, mx=1, exits=True, **kw):
    o = c.cyfer({"windows": W, "max_trades_per_day": mx, **({"tp_mode": "rr", "tp_rr": rr} if rr else {}), **kw}, **SESS)
    if not exits:
        o["exits"] = dict(NOEX)
    return o


V = {
    "ref: cyfer live (1/day)": single(),
    "combo max1": combo(mx=1),
    "combo max2": combo(mx=2),
    "combo max3": combo(mx=3),
    "cyfer max3 only": single(mx=3),
    "combo max3, RR3 fixed, no exits": combo({"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 3},
                                            {"tp_mode": "rr", "tp_rr": 3.0, "max_trades_per_day": 3}, 3, False),
    "combo max3, RR5 fixed, no exits": combo({"tp_mode": "rr", "tp_rr": 5.0, "max_trades_per_day": 3},
                                            {"tp_mode": "rr", "tp_rr": 5.0, "max_trades_per_day": 3}, 3, False),
    "cyfer max3, RR3 fixed, no exits": single(3.0, 3, False),
    "cyfer max3, RR5 fixed, no exits": single(5.0, 3, False),
}
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": o}}} for k, o in V.items()}))
    lab.show(res)
    print()
    for label in V:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        w = sum(1 for x in pn if x > 0)
        print(f"{label:<34} trades {len(pn):>4} win {w/max(1,len(pn))*100:4.0f}% mean {m:+7.2f} t {t:+5.2f}")
