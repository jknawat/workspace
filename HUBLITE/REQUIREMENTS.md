# HUBLITE: requirements

Collected from README.md on 2026-12-22. Source is Jack unless noted. Sizes in mm.
README.md has the history and the current state; this file only says what the design must do.

## Current concept (no battery, Fusion file "HUB Lite_with out batt")

| # | Requirement | Status |
|---|---|---|
| 1 | No battery in this concept | Done |
| 2 | Keep the customer styling. Do not change the outer shape just to make a part fit (no bumps or pads) | Followed; V2 changes only the rear slope and the depth, as Jack marked |
| 3 | Keep the 28 x 28 x 9.6 GPS antenna, in a new housing that fits it | Fits upright in `HOUSING_GPS_V2`, 0.15 clearance; no holder yet |
| 4 | Housing not longer than before (99 long was "too big") | Done: 92 long, 87 wide over the feet, about 57.6 high |
| 5 | Boards about 2.5 from the wall | Target. Not met everywhere (SMA, antenna and wire areas are tighter) |
| 6 | Shell: base wall 2.5; lid wall 2.0 (Jack's own Shell) | Done; locally 1.2 next to the antenna, 4 to 5 at the rear lid corners |
| 7 | BMS and MCU on one level, on bosses | Done: PCB underside z 14.20 |
| 8 | SOM V0.4 + Pi card at the top, held by bosses on the lid | Bosses done; screw type open |
| 9 | Four SMA connectors on the sides, not hitting the SOM | Placed; wall holes not cut |
| 10 | Flat parting line, same level front and back | Done: z 21.71 |
| 11 | Rear slot (recess) in the base stays | Done |
| 12 | USB-C and 3.5 jack openings match the real connectors | Openings removed for shelling, must be cut again |
| 13 | Concept wires dia 1.0: 3 connectors x 2 power wires, plus one coax per SMA to the Pi | Drawn; pairing not confirmed |

## Product requirements from the earlier V0.6 / V0.8 work

These were set for the battery version. Confirm which ones also apply to the no-battery concept.

- **IP66** (2026-12-14), still open. The O-ring trial was rejected and the reason was not given.
- Metal lid, plastic base.
- USB-C with screw lock (single M2 screw, 6.8 from the port centre).
- Three-key front buttons, flush with the front face.
- Wall 2.5 (V0.8 detail).

## Open questions

- Which BMS connector feeds the SOM and the Pi, and which SMA goes to which U.FL?
- Screws at the rear lid bosses: M2 into the standoffs, or self-tapping?
- Heatsink: it goes through the roof (top z 59.9, roof 55.0). Shorter heatsink or an opening?
- How is the GPS antenna held?
- MCU board has only two mounting holes. Is that enough?
