# cyfer_open: the course's 9:30 model in code

Source: the CYFER ICT course (notes in `ICT course notes/`, videos 3, 5, 6, 7).
Code: `src/tbot/strategy/cyfer_open.py`. Tests: `tests/test_cyfer_open.py`.
Backtest script: `scripts/research/cyfer_lab.py` (needs `data/long`, see `lab.py`).

Unlike `ict_confluence` it needs **no MT5 snapshot / EA**. It reads only candles,
so it works in backtest, paper and live the same way.

## The rules (all New York time, DST handled in code)

1. **Map.** Asia 20:00-00:00, London 02:00-05:00, previous-day high/low.
2. **Bias.** If London already swept exactly one side of Asia, only trade the reversal of it.
3. **Window 09:30-11:00.** A bar must pierce a session level and close back inside within 3 bars (a sweep, not a breakout). A level already traded through earlier that day is ignored.
4. **Market Shift.** A close beyond the short-term swing that led into the sweep, within 12 bars.
5. **Entry.** Retrace into the displacement FVG (or the last opposing candle body, "Reject Box") and close back in the trade direction. Optional `entry_mode = "mss_close"` enters at the shift candle.
6. **Stop** beyond the swept extreme + 0.25 ATR. **Target** nearest opposite session liquidity paying >= 1.5R, else 2R.
7. One trade per day.

Not encoded: the instructor's win-rate claims, "momentum" lots sizing, SMT (needs a second index feed).

## First backtest (USTECm M5, 2025-05 -> 2026-10, spread 112 pts, normal risk gate)

| variant | trades | net (3 periods) | PF (3 periods) |
|---|---|---|---|
| base (retest, london bias) | 64 | +184 / +267 / +58 | 1.23 / 1.53 / 1.07 |
| no bias | 65 | +184 / +161 / +312 | 1.23 / 1.32 / 1.44 |
| mss_close entry | 138 | +18 / +1012 / -233 | 1.01 / 2.06 / 0.85 |
| macro-only 9:50-10:20 | 12 | -50 / -297 / +5 | 0.50 / 0.00 / 1.02 |

Reading it honestly:
- The base is positive in all three periods but **t = 0.74**: with 64 trades that is not distinguishable from luck. Same standard as `docs/BACKTEST_FINDINGS.md`.
- About 3.5 trades a month. Low, as the course itself says ("if it isn't clear, skip").
- The 8 variants were run once and not tuned; do not cherry-pick the best-looking row (one period each is noise).
- Restricting to the 9:50-10:20 Macro window alone lost money on 12 trades: too few to conclude, but no support.

## Enabling it

Not enabled. `config/symbols/ustec.toml` still runs `ict_confluence`. To try it in
paper/demo, change that file's `strategy` to `cyfer_open`, replace its `[params]`
with the keys in `CyferOpen.defaults`, and drop the `ict_*` filters.
`tbot strategies` lists every parameter.
