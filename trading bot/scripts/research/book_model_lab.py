"""Backtest the book_model strategy (USTECm).  Run: .venv\\Scripts\\python.exe scripts/research/book_model_lab.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}


def bm(**kw):
    o = c.cyfer(kw, **SESS)
    o["strategy"] = "book_model"
    return o


V = {
    "ref: cyfer_open live": c.cyfer({"windows": [["02:00", "05:00"], ["09:30", "11:00"]]}, **SESS),
    "M1 fvg (RR>=2 target req)": bm(model="fvg"),
    "M1 fvg + htf": bm(model="fvg", require_htf=True),
    "M1 fvg + pd": bm(model="fvg", pd_filter="prevday"),
    "M1 fvg + htf + pd": bm(model="fvg", require_htf=True, pd_filter="prevday"),
    "M3 ote": bm(model="ote"),
    "M3 ote + pd": bm(model="ote", pd_filter="prevday"),
    "unicorn": bm(model="unicorn"),
    "unicorn + pd": bm(model="unicorn", pd_filter="prevday"),
    "M1 fvg, no pw level": bm(model="fvg", levels=["asia", "london", "pd"]),
}
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": o}}} for k, o in V.items()}))
    lab.show(res)
    print()
    for label in V:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        w = sum(1 for x in pn if x > 0)
        print(f"{label:<30} trades {len(pn):>4} win {w/max(1,len(pn))*100:4.0f}% mean {m:+7.2f} t {t:+5.2f}")
