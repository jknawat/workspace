import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import lab, cyfer_lab as c
if __name__ == "__main__":
    res = lab.run_all(lab.grid({k: {"symbols": {"USTECm": {"over": v}}} for k, v in c.ROLL_VARIANTS.items()}))
    lab.show(res)
    print()
    for label in c.ROLL_VARIANTS:
        pn = [p for r in res if r["label"] == label for p in r["pnls"].get("USTECm", [])]
        m, t = lab.t_stat(pn)
        print(f"{label:<30} trades {len(pn):>4} mean {m:+7.2f} t {t:+5.2f}")
