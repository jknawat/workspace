import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c

SESS = {"session": {"start": "00:00", "end": "23:59", "weekdays": [0, 1, 2, 3, 4]}}
V = {
    "NY 9:30 only (current)": c.cyfer(),
    "London 3-4 only": c.cyfer({"windows": [["03:00", "04:00"]]}, **SESS),
    "London 2-5 only": c.cyfer({"windows": [["02:00", "05:00"]]}, **SESS),
    "London 3-4 + NY": c.cyfer({"windows": [["03:00", "04:00"], ["09:30", "11:00"]]}, **SESS),
    "London 2-5 + NY": c.cyfer({"windows": [["02:00", "05:00"], ["09:30", "11:00"]]}, **SESS),
    "London 3-4 + NY, 2 trades/day": c.cyfer({"windows": [["03:00", "04:00"], ["09:30", "11:00"]], "max_trades_per_day": 2}, **SESS),
}
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": v}}} for k, v in V.items()}))
    lab.show(res)
    print()
    for label in V:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        w = sum(1 for x in pn if x > 0)
        print(f"{label:<32} trades {len(pn):>4} win {w/max(1,len(pn))*100:4.0f}% mean {m:+7.2f} t {t:+5.2f}")
