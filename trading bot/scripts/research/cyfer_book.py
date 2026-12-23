"""Backtest the book-derived rules on top of cyfer_open (London 2-5 + NY 9:30-11:00).

Run:  .venv\\Scripts\\python.exe scripts/research/cyfer_book.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
W = {"windows": [["02:00", "05:00"], ["09:30", "11:00"]]}


def v(**kw):
    return c.cyfer({**W, **kw}, **SESS)


V = {
    "live (London+NY)": v(),
    "skip Mon+Fri": v(skip_weekdays=[0, 4]),
    "skip Fri": v(skip_weekdays=[4]),
    "skip Mon": v(skip_weekdays=[0]),
    "daily bias (close), inside=skip": v(daily_bias="close"),
    "daily bias (close), inside=neutral": v(daily_bias="close", daily_inside="neutral"),
    "00:00 open filter (PO3)": v(open_filter=True),
    "prev-day premium/discount": v(pd_filter="prevday"),
    "require FVG": v(require_fvg=True),
    "displacement >=0.8 ATR": v(min_disp_atr=0.8),
    "min RR 2.0": v(min_target_rr=2.0),
    "TP asia range x1": v(tp_mode="stdv", stdv_mult=1.0),
    "TP asia range x2": v(tp_mode="stdv", stdv_mult=2.0),
    "book combo (skip Mon/Fri+open+FVG+RR2)": v(skip_weekdays=[0, 4], open_filter=True, require_fvg=True, min_target_rr=2.0),
}
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": o}}} for k, o in V.items()}))
    lab.show(res)
    print()
    for label in V:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        w = sum(1 for x in pn if x > 0)
        print(f"{label:<42} trades {len(pn):>4} win {w/max(1,len(pn))*100:4.0f}% mean {m:+7.2f} t {t:+5.2f}")
