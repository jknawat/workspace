# HUBLITE enclosure: status handover

This file records where the HUBLITE enclosure redesign stands, so work can carry on from another computer.

**Last update:** 2026-12-22. The newest work is in "START HERE" below; the V0.8, V0.6 and earlier parts are history.

## START HERE (2026-12-22): no-battery concept

**Fusion file:** "HUB Lite_with out batt" (project Drone, folder "Reconcept V0.6"). The sections from "No-battery concept" to the end of this file describe it. Requirements are in [REQUIREMENTS.md](REQUIREMENTS.md).

**Before switching computer:** the cloud copy was still version 1 when this was written, so the later work was only in the open Fusion window. Save the file in Fusion first. Backup of that state: `export/HUB_Lite_without_batt_2026-12-22.f3d` (in the local zip, not in git).

**Current model:**
- `HOUSING_GPS_V2` (bodies `LID_V2`, `BASE_V2`) is the current housing: 92 long, 87 wide, about 57.6 high, 12 deg rear slope, base 3.0 deeper.
- `HUB Lite  feedbackv0.5` is the previous housing, unchanged and hidden.
- Boards in use: `HUBLITE_SOM_V0.4`, `Battery_BMS_2S_V0.1`, `MCU_Hublite_Mock_up`. SOM V0.2, SOM V0.3 and the loose Pi card are hidden.

**Next:** GPS antenna holder and more clearance (now 0.15), heatsink through the roof, SMA / USB-C / jack openings, button board in the front wall, screw concept.

**Working rules:** Jack names each step, and only that step is done. Claude does not save in Fusion. All work stays in one Fusion file.

## Battery version (2026-12-16/17): detail design in HUBLITE_V0.8_detail

**How the case was made (the method used for every CAD project now):**

1. **Concept, no timeline (V0.6).** The shell was built by script as plain solid bodies: temporary shapes (slabs, cylinders, half-space cuts) joined or cut into the body. Size changes were done by cutting strips out, not by scaling, so corners, screw slots, keypad and ports kept their true size. Internals stayed as plain parts. Jack approved each step from screenshots.
2. **Parametric attempt (V0.7_detail), parked.** A new clean doc with user parameters (HousingW/L/H, CornerR, SideTaper, knee/roof radii), fully constrained profiles, split into LID_METAL / BASE_PLASTIC. Jack built the approved timeline himself (v7: side extrude, taper intersect, roof blend R58, lower corners 8.3, upper corners 8.8, waist R7, rear recess, split). Stopped: corners too big; R6/R5/R4 compared in `views/V0.7_detail/`, no choice made.
3. **Detail on the imported concept (V0.8_detail), active.** The V0.6 assembly was exported to STEP (`export/STEP_V0.6_2026-12-16/`) and imported into a new doc, so the housing arrives as plain solids. Detail is added on top as normal features.

**V0.8_detail (Fusion folder Drone > "Detial design"):**

- Housing component HUBLITE_Housing_67x92; local = world + (0, +5, -0.5). Bodies renamed LID_METAL, BASE_PLASTIC, SILICONE_KEYPAD; other imported bodies are Body1, Body2, ...
- The Shell command fails on these bodies (545 faces, tiny engraving and fin faces). So:
  - **Base cavity:** sketch BASE_CAVITY on plane BASE_FLOOR_TOP (FloorT 1.5) = section outline offset by WallT, minus R3 bosses at the lid inserts, cut 30 up. **WallT = 2.5 mm** (Jack, v5). FRONT/REAR_PORT_NOTCH cuts keep the port openings open through the wall.
  - Antennas moved inward with Move features (vector in WORLD coords): LoRa flex -1.0 x, BT flex +1.0 x, GPS antenna -0.2 y. USB-C not moved (Jack). No clashes; the BT antenna touches the wall. Pictures: `views/V0.8_detail/wall2.5/`.
  - **Lid (v6, saved):** LidWallT 2.5; side windows are closed metal recesses with 2.5 behind. Cavity = LID_CAVITY_TOOL (offset sketches LID_CAV_SIDE/TAPER/PLAN + inner fillet) intersected with a 26-direction erosion of the solid lid, giving base-feature body LID_CAVITY_FINAL. Heatsink stays solid above local z 40.0 over the RF shield (x -22.5..21.9, y -6.4..26.0). Pictures: `views/V0.8_detail/lid_step1/`.
- **Open:** the lid clashes with 23 parts (carrier HUBD783 edges, Pi card edges, 4 SMA bodies, antenna plugs, PCIe connector, button board, GPS corner, 1 standoff). Options to show Jack: thinner pads at the windows, a 2.0 lid wall, or local trims. Also still open: IP66 sealing (the O-ring trial was rejected; ask what Jack disliked first), V0.7 corner radius, PCB merge option A or B (`export/PCB_package_2026-12-15/HUBLITE_V0.6_PCB_free_space.pdf`).

## History: V0.6 concept (2026-12-11 to 12-16)

## Where the CAD lives

- **Fusion 360 cloud:** folder **"Reconcept V0.5"**.
  - **HUBLITE_Recon_V0.6** is the current working file. It was saved at the end of the session.
  - HUBLITE_Recon_V0.5 and V0.4 are older versions. They were left untouched.
- **Shape reference:** "HUB Lite - Concept 2.0 - 11.25.2026.STEP". Its bodies are Body22 (top), Body62 (bottom) and Body63 (base).
- **Pictures:** `views/V0.6/` holds 8 orthographic and iso views of the current design. `views/mockup_67x90/` holds the size mock-up.

Rule: all work goes into this one Fusion file. Make no extra documents, helper bodies or variants unless they're asked for.

## Bodies in V0.6 (component HUBLITE_Housing_V0.6)

| Body | Visible | What it is |
|---|---|---|
| TOP_SHELL | hidden* | Metal top, solid (not shelled). It is assumed to replace the Pineapple heatsink. |
| BOTTOM_SHELL | hidden* | Injection-moulded plastic bottom, solid. It has the ports and the side wings. |
| SILICONE_KEYPAD | hidden* | Concept purple 3-key silicone keypad. |
| BASE_PLATE | hidden | 1.5 mm base plate. |
| SIDE_FLANGE_FULL_alt | hidden | Alternative full-length side flange with ⌀3 holes. It overlaps the shell's bottom 4 mm; join it to the shell with Combine to use it. |
| MOCKUP_67x90 | **visible** | Size mock-up (see below). Delete it when you're done with it. |

\* Hidden only so the mock-up can be seen. Show them again to work on V0.6.

Coordinates: the housing occurrence sits at world z −0.55 cm, so **housing-local z = world z + 5.5 mm**. The API works in cm.

## What V0.6 is now (70 × 99 × 58.6 + 1.5 base)

- **Shell:** Concept 2.0 shape. Plastic bottom from z 0 to 31, metal top from 31 to 58.6.
  - The metal top's side chamfer is 20° from vertical (it was 24°).
  - The bottom shell is a straight vertical drop of the top's z 31 outline, so the seam is flush.
- **Side SMA channels:** a tilted floor, x = 28.5 − 0.2(z − 42), about 3 mm deep.
  - 2 bosses per side, ⌀10 with ⌀6.5 holes, at (y, z) (22.14, 46.62) and (−30.83, 45.43).
  - No SMA connectors are placed. A long SMA body would hit the SOM antenna connectors.
- **Corner screws:** Concept-style U-slots, R2.5, with an M2 landing at z 37.05.
  - Screw points: front (±27.24, −45.59) and rear (±28.13, 42.62).
  - ⌀2.4 through the top, ⌀3.2 × 5 heat-set insert holes in the bottom. Use M2 × 10 screws.
- **Corners:** R8.5 fillets on all 4 corners.
- **Button area:** open pocket, 36 wide and 1.7 deep, open through the top edge.
  - R3 bottom corners, R1.5 floor rounds, R0.8 rim round.
  - The silicone keypad sits in it.
- **Ports, all in the bottom shell, matched to the real connectors:**
  - Front, 3.5 mm jack (CUI SJ-3541AS): ⌀7 hole on axis (x −8.1, z 14.31).
  - Front, USB-C: 12.4 × 6.6 slot at (9.33, 13.56).
  - Rear, 2 stacked USB-Cs (MCU board top and bottom sides, 5.6 mm apart): one shared 12.4 × 12.2 R3.3 opening. Using both ports at once needs slim plugs (overmold 5.4 mm or less).
- **Side wings:** **Jack is finishing these himself.** Current state:
  - The shell's corner outline is kept, then an S-curve runs out to a straight side at x ±44, 4 mm thick.
  - 2 × ⌀5 holes per side at x ±39.5, y −24.5 and 21.5.
  - The blend where the wing leaves the corner isn't perfectly smooth; Fusion wouldn't fillet it.
- **Internals:** SOM, MCU board, charger board, power rail, 2 × 30 × 40 × 8 batteries, GPS patch upright at the rear, LoRa and BT flat antennas on the floor.

## Open decision: shrink to 67 × 90?

`MOCKUP_67x90` is the V0.6 shape scaled to 67 × 90 (same height, no wings). Feasibility check results:

- **Length is the hard limit.**
  - The inside must be at least 87 mm: the front jack face is at y −45 and the rear USB-C faces are at y +42.
  - So 90 leaves exactly 1.5 mm end walls.
  - The rear recessed panel (1.7 mm in from the rear corners) would put the rear USB-Cs flush with the outer surface, with no wall in front of them.
  - **Use 67 × 92**, or **67 × 90 only with a flat rear face**.
- **Width 67 is OK.** About 3 mm side gap at the 58-wide boards, but only 1 mm beside the 62-wide batteries.
- **The side SMA channels must go**, or be about 1 mm deep at most. Otherwise the wall at the SOM edge (x ±27, z 40–41) is only about 0.5 mm.
- **SOM 2-pin header** (TE 640454-2, 10 mm tall, at x 21–27, z 41–51) already touches the top chamfer at 70 wide. A mating plug needs about 3–4 mm more height, so use a right-angle or low-profile connector.
- **Corner screws:** the current points land inside the wall and must move inboard. That means 4–5 mm notches in the board corners, or screws from the bottom.

### Cables (not modelled yet; estimate for 67 × 90)

| Cable | Route | Verdict |
|---|---|---|
| Battery leads ×2 → JST-SH 2-pin on the charger | Down the front and rear end zones, not the sides (1 mm gap there) | OK if the leads leave the end of each battery |
| MCU ↔ SOM, JST-SH 8-pin, about 25 mm rise | Straight up behind the batteries (y 10–30), a clear area about 20 × 58 × 15 mm | OK |
| GPS antenna → NEO-M9N u.FL, 1.13 mm coax | Rear zone | Tight |
| LoRa / BT antennas → u.FL, coax | Up the 3 mm side gaps at board level | OK, with no slack loops |
| Keypad → board, about 4 wires | Front zone, above the charger (about 15 mm deep) | OK |
| Charger ↔ MCU, Hirose DF56 26-pin | Flat in the 3.5 mm gap under the MCU board | OK |

Also check: the model has **two MCU boards** (MCU:1 and MCU_Hublite_Mock_up:1) and a second charger copy (Battery_Charger_V0 Copy.2). Confirm which ones are real.

**Next step:** pick 67 × 92 or 67 × 90 with a flat rear face. Then rebuild V0.6 at that size without the side channels, move the screws inboard, and model the cables.

## Setting up on the new computer

1. Sign in to Fusion 360 and open **Reconcept V0.5 / HUBLITE_Recon_V0.6**.
2. Claude ↔ Fusion bridge, if you want Claude to keep driving Fusion: see `../Fusion MCP/README.md`.
   - Link the `addin` folder (ClaudeBridge) into Fusion's AddIns folder and start it.
   - Register `server/fusion_mcp.py` as the MCP server `fusion`. The MCP SDK must be pinned to `mcp<2`.
   - The bridge listens on 127.0.0.1:8765. The token is in `%APPDATA%\ClaudeBridge\token.txt`.
3. Script lessons:
   - The `cut_join` helper picks the **newest** body as its tool, so pass explicit body references when extra bodies exist.
   - Build cutters on the exact face plane, read from the face itself. Otherwise the joins leave seams and the fillets fail.
   - A piecewise shear leaves kinks wherever a curved surface crosses the cut.
   - In V0.5 the SOM occurrence snaps back when its position is captured. To shift the SOM, move everything else instead.

## Update 2026-12-14: 67 x 92, height now 52.6

- **Boards and standoffs (2026-12-15, v2: stock parts). Overrides older board notes. Coordinates are WORLD (housing-local y = world y + 5, z = world z - 0.5).**
  - Charger: rear corner tabs cut off; XT30 removed (its 2 pin holes at (-16.8, 1.33) and (-11.8, 1.33) can go); M2 half holes (U-slots, 2.2 wide) at the rear corners (+-24.0, 3.2). Now z 13.43-14.90.
  - Power rail z 20.90-22.50, MCU z 20.98-22.50, SOM carrier z 30.50-32.02 (unchanged). Charger -> rail = 6.0 mm, rail/MCU -> carrier = 8.0 mm, so all standoffs are stock lengths.
  - Ports follow the boards: front USB-C, ear, lug and 3.5 mm jack +0.575; rear USB-C +0.754 (on top of the earlier +2.405).
  - Component STANDOFFS_V0.6 (40 bodies). Positions (x, y):
    - A L/R (+-22.5, -43.57) charger holes: base boss (insert) -> charger -> M2x6+4 M-F standoff -> rail, M2x4 screw on top.
    - B-L (-17.0, -7.0) and B-R (22.5, -4.0): SMT M2 x 6 mm standoffs soldered on the charger (new pads with dia 2.2 holes, clear of the chips) -> rail, M2x4 screws. Closed in the charger model: XT30 pin holes, old B holes (+-13.5, -4.07), side half notches (+-24.9, -17.7) and the small hole (-23.5, -19.8).
    - G L/R (+-24.0, 3.2) charger half holes: base boss (insert), M2x5 screw on the charger.
    - Power rail: right side strip x 20.3..25, y -21.9..-1.07 filled (was cut out), so B-R has board to sit on. Old B holes filled.
    - E L/R (+-20.5, -38.5): M2x8+4 M-F standoff fixed on the rail with a nut underneath -> carrier, M2x4 screw.
    - C (-18.83, 2.4) MCU hole: M2x8+4 M-F standoff fixed on the MCU with a nut underneath -> carrier, M2x4 screw.
    - D (21.3, 32.05) MCU hole: base boss (insert), M2x5 screw on the MCU.
    - F (23.4, 25.5) new MCU hole: base boss (insert) -> MCU -> M2x8+4 M-F standoff (male into the insert) -> carrier, M2x4 screw.
    - PC-L (-12.4, -17.25) and PC-R (11.8, -17.25) (2026-12-16, in HUBLITE_V0.6 / Detial design): SMT M2 standoffs, OD 4, 2.78 mm tall (carrier top 32.02 to Pi card underside 34.8), soldered on the carrier top -> Pi card (its dia 2.6 holes), M2x3 screws. The DART sits under these spots, so the screws come from the top only. Height 2.78 is not a stock size: use a mPCIe standoff made for the 5.2 mm socket, or a custom one.
  - Holes: rail A x2, E x2, B x2 (old B holes filled), carrier x6 (E, C, F, PC-L/R), MCU x1 (F), all dia 2.2.
  - Parts list: 6 M2 heat-set inserts (OD 3.2 x 3); 2 brass M2x6+4 M-F hex 4; 2 SMT M2 x 6 mm (e.g. Wurth WA-SMSI); 2 SMT M2 x 2.78 mm (mPCIe card standoff); 4 brass M2x8+4 M-F hex 4; 3 M2 nuts; 8 M2x4, 3 M2x5 and 2 M2x3 screws.
  - Base bosses are separate bodies until the base is hollowed; D and F are 18.8 mm tall, so tie them to the wall with ribs then.
  - **Assembly order (lid off):**
    1. Press the 6 heat-set inserts into the base bosses (A L/R, G L/R, D, F).
    2. Outside the box: fit the 2 E standoffs on the power rail (male end down, nut under the rail) and the C standoff on the MCU (nut under the MCU). The 2 B SMT standoffs come soldered on the charger.
    3. Put the batteries in the base.
    4. Charger: drop it in (its front ports go where the lid tongue will be). Screw the 2 A standoffs (M2x6+4) through the charger into the A inserts, then the 2 G screws (M2x5) through the half holes.
    5. Plug the battery and charger cables.
    6. Power rail: put it on the A and B standoffs, 4 x M2x4 screws.
    7. MCU: plug the charger-MCU cable first, then drop the MCU in (rear USB-C at the rear opening). Screw the F standoff (M2x8+4) through the MCU into the F insert, and an M2x5 screw at D.
    8. Plug the cables that run under the carrier (MCU 8-pin JST to SOM, antenna u.FL).
    9. SOM carrier with the DART on it: put it on the E, C and F standoffs, 4 x M2x4 screws. Do this before the Pi card, because the C screw sits under the Pi card.
    10. Pi card: plug it into the mPCIe socket, press it down onto the 2 PC standoffs, 2 x M2x3 screws. Then antenna plugs, SMA cables, heatsink pad, keypad and button board, then the lid and its 4 screws.
- **PCB package (2026-12-15):** export/PCB_package_2026-12-15/ = HUBLITE_V0.6_PCB_brief.pdf (A3, picture-first: stack overview + outline overlay, assembly, one dimensioned drawing per board with every corner, hole, connector and top/bottom renders; renders in img/) + one DXF per board (charger, power_rail, mcu, som_carrier; mm, origin = board lower-left, same as the PDF drawings; layers OUTLINE, HOLES, MOUNTING, KEEPOUT_TOP/BOTTOM, CONNECTORS, NOTES).
- **Housing export (2026-12-14):** `export/HUBLITE_housing_V0.6_67x92x55.6.step` (LID_METAL + BASE_PLASTIC, both still solid inside, not for production). Pictures and dimension sheet in `views/V0.6_67x92x55.6/`.
  - USB-C screw pocket sides are now tangent to the round top (front and rear).
  - Fixed: a 0.004 mm skin closed the three key openings, so the lid had an internal void. After each lid change check that the body has exactly one shell (`lump.shells`).
- **NEWEST 5 (Jack, 2026-12-14): lid screws on the corner diagonal, soft edge. Overrides the bullets below.**
  - Lid screws M2 at (+-28.2, -41.2) and (+-28.2, 40.2), 5.3 from both outer faces, as in Concept 2.0. The slots (R2.5, landing z 31.05) open along the 45 deg diagonal. All four insert holes in the base are now dia 3.2 x 5 with at least 1.5 plastic around them (the front ones were 3.2 deep), so one insert and one screw length fits all.
  - The crease at z 31 on the front face, rear face and corners is now a smooth parabolic blend: z 28.9 to 33.1 at the front, z 28.2 to 33.8 at the rear.
- **NEWEST 4 (Jack, 2026-12-14): keys centred in their pocket, smooth corners. Overrides the bullets below.**
  - Jack meant the keys, not the pocket: the pocket stays as in NEWEST 3, and the keypad and button board moved another 2.25 up the face (4.25 in total).
  - All 4 corners of lid and base rebuilt. The base is a plain R8.3 cylinder and the lid corner starts from exactly the same R8.3 arc at z 25. On the side faces the corner's edge is one straight line from z 25 to the roof (y -38.2 + 0.20 (z-25) at the front, 37.2 - 0.43 (z-25) at the rear). On the front and rear faces it is vertical (x 25.2) up to z 31, then straight (0.266 per mm). The corner section is a conic between those lines, so the roof corners are slightly oval (about 8 x 6.5).
  - Side window ends follow the new corner lines. Rear SMAs moved 0.6 forward, now (y 18.9, z 47.5).
- **NEWEST 3 (Jack, 2026-12-14): height 52.6 -> 55.6, finned heatsink in the lid, dia 14 antenna holes, rear window, buttons up. Overrides the bullets below.** Use the latest saved version. Versions 67 and 68 have a paper-thin skin closing the button pocket by mistake.
  - Keypad, its pocket and the button board moved 2.0 up along the sloped front face (y +0.71, z +1.87). The pocket still runs out through the roof edge.
  - Rear window on the rear slope, 1.5 deep, R2 corners, z 38.4 to 53.9, half width 17.5 bottom and 13.6 top. The bottom edge is higher than in Concept 2.0 because the PCIe connector (top z 36.8, y 40.8) sits right behind it.
  - HEATSINK_CUT is deleted. The lid has an open pocket instead: x +-16.3, y -6.5 to 26, R3 corners, floor z 42 (V0.4 style). Over the rear SMAs (|x| > 6.3, y > 12.6) the floor is only at z 52.6.
  - 9 fins along x, 1.4 thick, 2.0 gap, 2 mm short of the pocket side walls. Normal fins end 2.0 under the roof surface, the logo fins are flush with it. The logo moved over the pocket; the old engraved one is gone. DARK 30 is still engraved.
  - Lid underside is still solid. When hollowing: heatsink floor underside at z 40.0 (RF shield top is 39.5, 0.5 mm thermal pad), pocket walls 1.5.
  - SMA pockets dia 14 (real antenna root about 13): front (y -27.0, z 39.9), rear (y 19.5, z 47.5). Side window ledge now z 32.4, top edge z 55.0. Side slope 13.1 deg.
  - The four ANT_PLUG directions did not change. Plug 1 only just touches the cable end of the front left SMA (0.01 mm3).
- **REQUIREMENT: IP66 (Jack, 2026-12-14), still open. The O-ring trial below was REJECTED by Jack ("not like it", reason not given yet) and undone. The live model is the version 64 state: no O-ring, metal 2.9 mm, rear recess, screw above the USB, notch in the rail. Version 65 holds the trial; the values below are for reference only.**
  - Body ORING_1.5: cord 1.5, centre line 272.6 mm, flat at z 25, centre at x +-27.1, y -43.5 and 42.9, corner radius 6 front and 4 rear. Groove 2.0 wide x 1.15 deep in the lid (about 23 % squeeze). Own numbers, to be confirmed by an O-ring supplier.
  - Base and lid are still solid. When hollowing keep: lid metal at least 0.5 to 0.7 beside the groove, base shelf under the ring to about x +-26.3 (boards are up to 52 wide), front wall y -44.9 to -42, rear wall y 44.2 to about 40.6.
  - Lid skin around the ports is 1.5 thick, down to z 4.0 (was 2.9, z 9.6). Rear recess filled, rear face flat at y 45.5.
  - Lid screws moved outside the ring: (+-30.3, -39.0) and (+-30.3, 37.9), insert dia 3.2 x 5, at least 1.5 plastic outside.
  - USB cable screw below the USB: z 8.78, blind hole for an M2 brass insert in the base (dia 3.2 x 3.5, then dia 2.3 to 5.4 deep). Plug pocket ends at y -43.9 and 42.4. Bores for the USB rubber ring (9.74 x 3.96) and the jack nose (6.2 x 4.86, with a recess for a gasket behind the wall). Check both bores against the connector data sheets.
  - GPS 1.1 forward (y 30.65 to 40.25), Bluetooth 2.5 lower (z 15 to 21), LoRa 2.8 lower (z 1.7 to 21.7).
  - The power rail notch is suppressed in the timeline (not needed while the screw is below).
  - Open: SMA seals, keypad seal, pressure vent, lid stiffness over the 77 mm between screws (the LoRa antenna blocks a middle screw on the right), assembly order (charger slides forward and MCU slides back into the port holes).
- **NEWEST 2 (Jack): base = plastic, lid = metal; wings removed; smooth sides; ports in the metal lid; USB-C screw lock. This overrides the bullets below.**
  - Wings are gone from BOTTOM_SHELL (Jack adds his own). The waisted corners that went with them are gone too: plain 67 x 92 outline with R8.3 corners, in base and lid.
  - Lid sides are one straight slope (14.4 deg) from the parting line (x 33.5, z 25) to the roof edge (x 26.4, z 52.6). The kink at z 31 remains only on the front and rear faces. Side window floor unchanged, so it is now about 2.7 deep at the ledge.
  - The lid reaches down around the ports to z 9.6: front x -14.5 to 20.5 (y -46.5 to -43.6), rear x -1.4 to 20 (y 41.95 to 43.8). 0.1 mm gap to the base. The base front and rear walls have matching cut-outs.
  - Cable ATTEND US-CPCP-12001 (drawing rev 1): single M2 screw 6.8 above the USB centre, body 12.35 x 6.5, plug 6.65 long. Screw tip length is not dimensioned, about 5 mm scaled from the drawing; the ear shape is scaled too.
  - USB centre (x 9.27, z 15.58), M2 hole (dia 1.6, to be tapped) at z 22.38. Plug pocket 13 x 7.1, ear seat at y -43.9 front and 42.4 rear. Thread length 1.8 mm front, 3.2 mm rear.
  - Front screw tip passes only about 0.05 mm above the power rail board: notch 5 x 3 cut in the rail's front edge (x 6.8 to 11.8) on Jack's OK. The notch is live.
  - Rear M2 boss (y 39.2 to 42, z 20 to 25) sits under the carrier tab: fit the Pi/carrier stack into the lid about 2.5 mm forward, then slide it back. Not checked as a full motion yet.
- **NEWEST (Jack's sketches): boards cut, Pi moved, DART turned. Where this differs from the bullets below, this one is right.**
  - Boards cut on both sides (Jack): power rail and charger to x +-25 (50 wide), MCU board to x +-26 (52 wide; its parts and pads reach 25.4). On the charger this cuts through the four locating holes (x +-24.9, y +-12.7) of the hidden KEL side connectors. The link to MCU_Hublite_Mock_up is broken (Jack): the MCU board now lives in V0.6 and the separate file is unchanged and still has the old outline.
  - Carrier board HUBD783_PCB: rear tab 40 wide, to y 41.3 (was 35.5).
  - Pi card (Pineapple) and its PCIe connector moved 6.3 mm to the rear. Limit: the PCIe connector ends 0.5 mm before the tab edge.
  - DART-MX8M-Plus and its three DF40 connectors turned 90 deg clockwise seen from above: x -15 to 15, y -25 to 30. GPS blocks it further back. The two small antenna connectors (J4, J5) are now at the left rear, near the Bluetooth antenna.
  - Rear SMAs 0.8 mm higher, now (y 22.4, z 45.6), because the Pi shield moved under them. Window top edge raised to 0.6 mm under the roof line; the gap to the pocket is about 1.1 mm (was 1.3).
  - ANT_PLUG_1..4 (20 mm) now at 32, 0, -32, -14 deg from straight forward, no heatsink cut needed for them. HEATSINK_CUT moved with the Pi and has deeper rear corners for the SMAs: 19.5 % less metal than the full mock-up.
  - How: the two rigid groups in HUBLITE_SOM_V0.1 are suppressed so the parts could move. DART `Pcb` and the four MMCX snapped back, so they carry a Move feature on the body instead.
- **LATEST, height 58.6 -> 52.6 (Jack: as low as possible). The z values in the bullets below are from before this step.** In the housing frame everything from the SOM up (SOM, SMAs, plugs, buttons, keypad, top shell) moved down 6.0. Parting line is now z 25. Batteries, charger, MCU and power rail kept their z. GPS is 4.0 lower (z 1.67 to 29.67), Bluetooth 3.0 lower, LoRa 6.2 lower.
  - What stops it: GPS (28 tall) has 0.33 mm to the SOM carrier board and stands on the floor.
  - **Power rail board raised 2.4 mm (Jack), now z 19.73 to 21.33**, 0.5 mm above the 3.5 mm jack. No notch needed. Front insert holes in the bottom shell are now 3.2 deep (z 21.8 to 25, was 5) because the board corner sits beside them: use M2 inserts 3 mm long and check the screw length.
  - New middle board space: 4.0 mm high in front of y 5 (was 6.4 before the rail moved), 4 mm over the MCU, 2.3 mm over the 8-pin JST (board and parts together).
  - **Side window copied from Concept 2.0 (replaces the channel):** bottom ledge z 33.6, top edge 1.2 mm under the roof line, sloped ends, R2 bottom corners, about 2 mm deep at the ledge and fading out at the top. Both SMA pockets sit inside it, moved inward after Jack's sketch: dia 10.6 (was 12), front (y -27.0, z 39.8), rear (y 22.4, z 44.8); lowered on Jack's request so they clear the window top edge by about 1.3 mm. Jack's sketch was front (-23.75, 40.0) and rear (19.25, 43.7); the SOM antenna plugs block the front and the SOM RF shield (top z 39.5) blocks the rear from going lower. Walls around the pockets are about 0.75 mm at the tightest spots.
  - The 2-pin SOM header (c-640454-2) is not used (Jack) and is hidden.
  - **Antenna plugs: the stiff length is about 20 mm (Jack; part number unknown).** ANT_PLUG_1..4 are full 20 mm from the connector axis, at 110, -35, -55, -45 deg from straight forward (positive = toward +x). They only fit in these directions. HEATSINK_CUT has a small notch at the front edge for plug 1 and its cable. This replaces the 9 to 11 mm limit mentioned below.
  - HEATSINK_CUT also has both rear corners cut for the rear SMAs (about 10 % less metal than the full mock-up).
  - Washer is dia 10.2 in a dia 10.6 pocket: no socket fits around the nut, so turn the hex body from inside.
  - Side walls above z 31 are steeper (13 deg from vertical, was 20) so the window and the SOM header both fit. Roof is about 2.8 mm wider per side; outer size unchanged.
  - Front screws moved 0.9 mm outward to (+-26.43, -41.67), top and bottom.
  - HEATSINK_CUT: Jack's mock-up trimmed (top 0.9 mm, front edge and sides) to leave a 1.5 mm wall plus 0.5 mm air. The original mock-up is hidden.
  - Rear opening reduced to one USB-C (12.4 x 6.6), because the two-port opening would reach the new parting line.
  - Housing-local z = world z - 0.5 mm now (y still world + 5).
  - Last version at 58.6 is in the Fusion version history ("V0.6: before height reduction").
- New component **HUBLITE_Housing_67x92** in HUBLITE_Recon_V0.6 (TOP_SHELL_67x92, BOTTOM_SHELL_67x92, SILICONE_KEYPAD_67x92). The old 70x99 housing is unchanged and hidden.
- Made by removing plain strips (3 mm in x, 7 mm in y), not by scaling. Corners, screw slots, keypad, logo, text and ports keep their true size.
- **Side channels** start behind the SOM 2-pin header (y about -15 to 31, ledge z 44.6), because the header cannot be changed (Jack) and its pins reach the wall.
- **SMA connectors are horizontal and recessed** (Jack's layout). Each sits in a dia 12 round pocket with a dia 6.5 hole. Centres (y, z): front (-29.0, 46.0), rear (26.8, 51.2, moved back to clear the heatsink). Washer seat at |x| 19.42 front and 17.54 rear; thread tip stands about 0.75 mm past the side. Panel about 2.1 mm, wall around the pockets about 1 mm minimum. Antenna base is dia 6.5 (Jack). SMA tails are cut to 17 mm behind the washer.
- **SOM antenna plugs** must not cross the heatsink (Jack). ANT_PLUG_1..4 fan forward (55, 0, -52, -12 deg from straight forward). The straight part is shortened to 9-11 mm from the connector axis; the full 22 mm model does not fit. Jack's ANT:1..4 are hidden with their original angles.
- Wings carried over: overall width 85, 2 x dia 5 holes per side, 39 apart.
- **Layout:** SOM 5 mm further back, GPS +0.9 mm in x, button board moved with the front wall and then 2.2 mm closer to the keypad (2.66 mm gap left). Battery_Charger_V0.2 is the real charger; the Copy.2 is hidden.
- **Coordinates:** the SOM cannot be moved in Fusion (its inner parts snap back), so everything else was moved -5 mm in y. Housing-local y = world y + 5 mm, z = world z + 5.5 mm. When moving nested boards, transform only the top-level occurrence.
- **Stack (2026-12-14, Jack: batteries to the bottom, new board in the middle, BT and LoRa on the side walls):**
  - Batteries z 1.7 to 9.7, turned 90 deg (Jack): one rear (y 0 to 30), one front (y -35.5 to -5.5), both x -20 to 20. Charger, power rail, MCU and GPS raised 2.1 mm; all port openings raised 2.1 mm with them.
  - Free middle space for the new board: up to 58 wide, y about -41 to 31. Height 12.4 mm in front of y 5 (z 19.2 to 31.6); over the MCU board 10 mm, and 8.3 mm above the 8-pin JST at the left rear.
  - Bluetooth antenna flat on the left wall (x -32 to -30, y -16 to 16, z 20.5 to 26.5).
  - LoRa antenna on the right wall as LORA_ANT_SIDE, 69 x 20 x 0.5, following the wall (z 10.7 to 30.7). Jack confirmed it is flexible: a stiff 1.6 mm plate 69 mm long does not fit beside the 58 mm boards. Jack's flat Lora ANT body is hidden.
  - The charger's jack and USB-C bodies, like the SOM parts, keep absolute positions in Fusion. Move them separately whenever the charger moves.
- **Rear screws:** both moved 1.9 mm outward along their slots, to (+-27.76, 41.65). The MCU board notch cannot be widened (Jack). This leaves about 1 mm of plastic between the left insert hole and the GPS.
- **Open:**
  - When the shell is hollowed, keep the panel at the SMA seats at about 2.1 mm.
  - Check the real antenna plugs (width 4 and height 5 mm are from Jack's model; stiff length 20 mm from Jack).
  - SOM 2-pin header: no check yet that a mating plug fits above it; wires soldered to the pins are the safe option.
  - New middle board: size and connectors not known yet.
  - Cables not modelled.
- Pictures: `views/compare_70x99_vs_67x92/`.

- **Customer housing clash report (2026-12-21):** views/customer_feedback_2026-12-20/clash_report/HUBLITE_customer_housing_clash_report.pdf (plus the .html and pictures 01-11). Customer feedback v0.5 housing aligned to V0.6 (y -5.5, z +0.5) against all visible internals. 6 problem areas: side windows 10 mm deep (SOM, heat sink, RF shield), curved bottom plate through both batteries, front/rear slopes ~7 mm lower (antenna plugs, PCIe), front ports ~4 mm low, rear USB-C off-centre, front SMA holes ~6 mm low with no rear SMA holes. The new upper part UPPER_CUST_V0.1 (customer lid fitted to 67x92, chamfer top, our SMA/grille) is in HUBLITE_Recon_V0.6 (unsaved).

- 2026-12-21: UPPER_CUST_V0.1 rear slope changed to our TOP_SHELL slope (customer rear window and latch blocks removed, from z 25.6 up, y > 24). PCIe connector no longer sticks out. Pictures: views/customer_feedback_2026-12-20/rear_slope_fix/.
- 2026-12-21: UPPER_CUST_V0.1 side window added on both sides: customer window outline (30 x 22, R2.5, arched top-front) moved to sit between our SMA holes (y -24.05..5.95, z 31.7..53.7), 1.5 mm deep, with 10 new grille slots (1.6 wide, 1 mm deeper) replacing the old grille frame. No new clash. Open: corner screw pockets are a mix of our R2.5 screw pocket and the customer arch slot (thin wall and fin left).
- 2026-12-21: UPPER_CUST_V0.1 side profile cut to customer design with timeline (sketch SIDE_PROFILE_CUST + extrude CUT_SIDE_PROFILE_CUST); rear kept on our slope (PCIe). Top now 55.5.
- 2026-12-21: Charger board (Battery_Charger_V0.2 / BatCF9A_PCB) extended rear to y 36.0 with GPS notch (x < 5, y > 24.5), timeline sketch BOARD_EXTENSION_REAR + extrude. MCU rear USB-C (2178040001) moved into the charger component, rear-facing, x 9.89..19.92, y 28.35..37.02, z 14.51..18.86. Housing rear USB-C opening not moved yet. Pictures: views/charger_board_rev/.
- 2026-12-21: new board:1 (HUBLITE_SOM_V0.2 + Battery_BMS_2S_V0.1) links broken, seated on the old SOM/charger PCB positions (Position63). BMS PCB: rear extension to y 36 with GPS notch, old rear U-slots and JST XH holes filled, new U-slots at (-24, 21.76) and (24, 33.26), new JST XH holes (timeline sketches BOARD_EXT_AND_FILLS, NEW_NOTCHES_AND_JST_HOLES). Moved: JST XH left -> x -24.5..-17.1 y -15.1..-9.3, JST XH right -> y -28.6..-22.8, DF56C rotated 90 deg to x 17.1..19.7 y -15.7..-3.0, BM07B down to y -29.2..-20.1; rear USB-C added (x 9.89..19.92, y 28.35..37.02). Open: left JST XH pins land on bottom-side DFN-8/0805/0402 parts; housing rear USB-C opening not moved. Pictures: views/charger_board_rev/04-05.
- 2026-12-21: Pillars re-arranged for the extended BMS (STANDOFFS_V0.6 base feature): D (21.3, 32.05) and F (23.4, 25.5) now 11.2 boss + insert under BMS, M2x6+4 standoff BMS->MCU (F keeps its MCU->SOM standoff; D screw M2x4 on MCU); GL moved to BMS rear-left slot (-24, 21.76); GR removed (old corner filled). BMS PCB: M2 holes at D/F (sketch MCU_PILLAR_HOLES_D_F). Rear USB-C shifted 1.2 mm left (x 8.69..18.72) to clear D. Open: power rail board hidden, so pillars A, E, BL and BR have nothing to hold above the BMS; right rear slot (24, 33.26) unused (D is 3 mm away); left JST XH 0.3 mm from BL.
- 2026-12-21 (later): BMS battery JST XH x2 laid horizontal (opening to left edge, x -25..-14.6), old pin holes filled. Pillar holes now shared by BMS and MCU: C (-18.83, 2.4) BMS hole + M2x6 standoff/stud/nut below BMS; D merged to (23.0, 32.0) on both boards (BMS rear-right slot filled, old MCU D hole filled); FR (23.4, 3.2) new hole on both boards, floor boss + standoff + screw (was F lower stack); F (23.4, 25.5) keeps only the MCU->SOM standoff with a nut under the MCU. Rear USB-C back at x 9.89..19.92. No clashes on the changed pillars.
- 2026-12-21 (latest holes): BMS holes = C (-18.83, 2.4), O (14.4, 4.4), U-slot F at right edge (23.4, 25.5), rear-left slot GL (-24, 21.76), plus original front/side holes. D (23, 32) and FR (23.4, 3.2) removed and filled. MCU board: front-right notch filled (x -4.5..26, y 0..8.5) to carry hole O; MCU holes = C, O, F. Pillars: C and O = M2x6 standoff BMS->MCU with stud + nut under BMS, screw on MCU; F = 11.2 floor boss + insert, M2x6 standoff BMS->MCU, then existing MCU->SOM standoff. No clashes.

- 2026-12-21 (later): **Quick concept CONCEPT_V0.6_CustLook** in HUBLITE_Recon_V0.6 (unsaved). Copy of Jack's plain lid (UPPER_CUST_V0.1 Body3, 28 faces) and base (BOTTOM_SHELL_67x92), both now hidden, with customer-look features cut in as plain bodies (one Base Feature, no timeline): CONCEPT_LID, CONCEPT_BASE, CONCEPT_KEYPAD. World coords.
  - Lid: side window 1.0 deep with sloped ends and top 2.5 under the roof line; 9 grille slots (1.6 wide, 0.8 deeper, y -21..3); SMA pockets dia 14 at (y -32, z 40.4, floor x 23.6) and (y 13.9, z 45.5, floor x 23.0) with dia 6.5 holes; front key panel 38 x 11.7, 1.0 deep, 3 keys 9 x 9 at x -12.5/0/12.5 centred z 38.3 (on the button board axis); rear window 30 x 16, 1.5 deep; corner screw slots R2.5, landing z 31.5, at (+-28.2, -46.2) and (+-28.2, 35.2) over the base insert holes.
  - Base: customer side ears (Body9, x > 33, shifted 0/-5.5/+0.5) joined on; jack hole dia 7 at (x -8.09, z 17.5); front USB-C slot 10.4 x 4.7 at (9.35, 16.69); rear USB-C slot at (14.9, 16.68).
  - Fit: all visible internals stay inside the solid shell; nothing within 1.0 mm of any cut except the rear SMA holes, which pass through the PIN_100-M04 heatsink mock-up (SMA/heatsink overlap was already there). Not done: logo, DARK 30, USB teardrop screw tabs, curved underside, hollowing. Pictures: `views/V0.6_custlook_concept/`.
  - 2026-12-21 base v2 (Jack: wings were floating; make them level with the bottom and add the curve by growing the bottom): CONCEPT_BASE extended downward and its underside cut with the customer's own sphere (R 193.06, centre world (0, -5.5, -192.56) = customer sphere lowered 8.0). Apex stays at z 0.5 under the cells (floor at least 1.5 everywhere); bottom edge is about z -5.0 at the front/rear middle, -2.4 at the side middle, about -7 to -8 at the corners. Ears lowered 8.0 too, so they sit flush on the same curved surface. Overall height grows about 8 mm at the corners. Pictures 05-08 in `views/V0.6_custlook_concept/`.
  - 2026-12-21 side window v2 (Jack: fix the side window): the long trapezoid frame is gone. Now, per side: two separate round SMA pockets (unchanged positions) and, between them, one rounded window y -23.5..5.4, z 34.5..53.3, R2.5 corners, top-front corner following the roof line 2.8 below it, 1.0 deep; 10 slots 1.6 wide with round ends (y -20.9 + 2.6k), 0.8 deeper. Nothing within 1.0 mm of the cuts (except the rear SMA hole in the heatsink mock-up, as before). Pictures 09-11.
  - 2026-12-21: side window and grille ("heatsink") removed from CONCEPT_LID on Jack's request; he models that area himself. The side faces are plain again between the two SMA pockets (pockets kept). Picture 12.
  - 2026-12-21 (evening): Jack reworked CONCEPT_LID himself with timeline features (right-side recessed band joining the SMA pockets with draft + fillets, roof chamfer, bigger 1.5 deep front panel, keypad body removed). Checked: one solid, internals inside, wall behind the band at least 1.7 (SOM 2-pin header, Pi card edge); left side has no band yet; panel floor is 5.2 from the button board. Then on his request body HEATSINK_FINS_R added (own Base Feature "HEATSINK_FINS_R", not joined to the lid): 9 fins 1.4 thick, pitch 3.0 (y -21..3), standing on the band floor, tops 0.5 under the outer side surface, 1.5 gap to the band's bottom wall, touching its top wall. Pictures in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (evening, later): HEATSINK_FINS_R (my plain ribs) deleted on Jack's "undo". Replaced by body HEATSINK_R (Base Feature "HEATSINK_R_customer", not joined): the customer's own fin part (feedback Body27) aligned (0, -5.5, +0.5), z-scaled 0.82 about z 29.5, moved x +9.6 / y -3.1 / z +4.7, then clipped to Jack's right-side band: 10 fins with round ends, y -21.8..3.2, z 36.3..50.2, tips 0.3 under the outer side surface, 0.5 lower in the z 38..45 step band like the customer. Its back plate ends up inside the lid wall, so only the fins remain. Pictures h, i in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (night): Jack deleted HEATSINK_R and cut a stepped window pocket in the right-side band himself (y -22.5..4.4, z 35.9..50.6, R2.5; floors: sloped strip at the bottom, x 24.5 above z 40.4, deep part x 21.5 for y -10.9..4.4, z 43.3..50.6). On his request new body HEATSINK_R (Base Feature "HEATSINK_R_fins", not joined): 10 fins 1.2 thick, pitch 2.6 (y -20.75..2.65), round ends, z 36.8..49.7, standing on the pocket floors, tips 0.3 under the outer side surface and 0.5 lower in the z 38..45 step band. Note: the deep part of the pocket (x 21.5) is 0.7 mm inside the PIN_100-M04 heatsink mock-up (x 22.2), and the x 24.5 floor just touches the SOM 2-pin header. Pictures j, k in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (night, later): Jack: fins must stay in the hole. HEATSINK_R rebuilt (same Base Feature): the 10 fins are now clipped 0.3 under the band floor plane (x = 27.77 - 0.1182 (z - 44.23)), so nothing stands out of the window pocket into the band. Fins z 36.9..49.7 (front one to 48.5), x from the pocket floors (21.5 / 24.5 / sloped strip) to at most 28.33. Pictures l, m.
  - 2026-12-21 (night, v3): Jack's rule for HEATSINK_R: inside the hole, 2 mm from the window outline all round, 2 mm between fins. Now 8 fins, 1.11 thick, 2.0 gaps, y -20.5..2.4; z 37.9 to 2.0 under the window top (46.5 at the front fin rising to 48.6); round ends; tips 0.3 under the band floor. Pictures n, o.
  - 2026-12-21 (night, mirror): Jack joined the fins into CONCEPT_LID himself (Combine2, plus Sketch8/Extrude8/Chamfer4). On his request the right side was mirrored to the left with timeline features in the concept component: SPLIT_LID_AT_CENTRE (YZ plane), RemoveBody of the left half, MIRROR_LID_RIGHT_TO_LEFT (joined). Lid is one solid, one shell; before the mirror the left half differed from the right only by the missing band/window. Left side clearances: deep pocket floor (x -21.5) is 1.3 mm inside the PIN_100-M04 heatsink mock-up (x -22.8), 0.47 from the RF shield, 0.54 from a TMM-103 pin header; Pi card edge 1.3. Pictures p, q, r in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night): window outline +1 mm all round (Jack). Done in Jack's own Sketch5 (so the mirror follows): offset d1910 -2.5 -> -1.5 (top and bottom), right line d1911 9.5 -> 8.5 from the rear SMA centre, left line: tangent constraint removed and new dimension d1934 = 8.5 from the front SMA centre. Window is now y -23.5..5.4, bottom z 34.9, top 1 mm higher. Fins base feature HEATSINK_R_fins rebuilt on the new floors with the same fin positions (they are now 3 mm from the outline at the sides). Lid = one solid on both sides. OPEN: Chamfer4 (Jack's 1 mm chamfer, 8 edges on the fins) lost its edge references after the rebuild and shows a warning; edges must be re-picked. Things tried first and removed: OffsetFaces on the wall faces (fails, ASM_REM_NO_SOLUTION) and a TempBRep ring cut (ugly notches). Pictures s, t, u in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 2): fins made taller to follow the bigger window (Jack): HEATSINK_R_fins rebuilt with the same 8 fin positions, bottom z 36.9 (was 37.9), tops 2.0 under the new window top (47.5 at the front fin rising to 49.6, was 46.5..48.6). Whole timeline healthy afterwards, Chamfer4 included. Pictures v, w.
  - 2026-12-21 (late night, 3): side wings revised to Jack's red-line sketch (both sides): the wing top is now one straight slope from the lid knee line (x 33.5, z 32.5) down to the old wing tip top (x 43.5, z 4.5), about 19.7 deg from vertical (lid side slope is 16.7). Same plan outline as before (lugs + web), bottom, lug holes and strap slots unchanged. Made as added material only: features WING_SLOPE_LID_PART + JOIN_WING_SLOPE_TO_LID (rib x 33.5..36.0 on the lid band z 25.5..32.5) and WING_SLOPE_BASE_PART + JOIN_WING_SLOPE_TO_BASE at the end of the timeline. The wing therefore crosses the parting line. Lesson: do NOT replace the body in Base Feature1 once Jack has features downstream - it made his Fillet4/Chamfer3 (rear window, in the lid) lose their edges; both were re-picked (Fillet4 = 2 top corner edges; Chamfer3 = the 3 floor edges of the rear window, tangent chain ON) and now match the old result exactly (same faces, lid volume 135796). Pictures x, y, z, z2, z3 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 4): port openings cut in CONCEPT_BASE (Jack had removed the old concept recesses with RemoveFaces2/3; base is a plain solid). Features PORT_CUT_TOOLS + CUT_PORTS_IN_BASE at the end of the timeline. Front: USB-C (centre x 9.28, z 16.68) and 3.5 jack (x -8.09, z 17.5, hole dia 7). Rear: USB-C (x 14.97, z 16.67). Each USB-C = plug-overmold pocket 13.9 wide x 14.4 high (R2 corners, floor 0.8 mm in front of the receptacle mouth: y -49.4 front, y 37.8 rear) + shell opening 9.3 x 3.5 + M2 screw hole (dia 1.6 pilot, 5 deep) 6.8 mm BELOW the port centre (z 9.88). Screw position from the USB-IF Type-C Locking Connector Spec R1.0 fig 3-1 (single screw: M2x0.4-6g, 6.8 from plug shell centre, screw sticks out 3.5 +/-0.25, overmold 12.85 max wide, 13.5 max high); the cable is Coolgear CG-G2CCTSSL-1M (single top screw, built to that spec; Coolgear's own drawing could not be opened). Screw put below because above (z 23.5) the pocket would cross the parting line at z 25.5. Screw holes hit no internal part. Open: base is plastic, so the real part needs an M2 brass insert or a metal threaded plate here; confirm on the real cable before detail. Pictures p1..p4 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 5): USB-C plug pockets (front and rear) changed from rectangle to a rounded triangle like the locking plug overmold: hull of three R3.9 circles at (port centre -3.05), (port centre +3.05) and the screw axis 6.8 below. Wide at the port (13.9), narrowing to the screw. Done by replacing the tool body inside PORT_CUT_TOOLS (roll before CUT_PORTS_IN_BASE, updateBody, move to end). Openings, screw holes and jack hole unchanged. Pictures q1..q3 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 6): rear USB-C cut (pocket + opening + screw hole) moved 2 mm toward the centre, x 14.97 -> 12.97 (Jack's arrow in the rear view). Tool body replaced inside PORT_CUT_TOOLS again. NOTE: the rear receptacle on the board (Battery_BMS_2S_V0.1, USB_C_Receptacle (2):2) is still at x 14.97, so the opening is now 2 mm off the connector until the board connector is moved too - not moved by Claude, Jack to decide. Pictures r1, r2 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 7): on Jack's request the rear USB-C receptacle on the board (new board > Battery_BMS_2S_V0.1 > USB_C_Receptacle_Molex_2178040001 (2):2) was moved 2 mm toward the centre to match the opening: world x centre 14.97 -> 12.97 (occurrence transform, position captured). Mechanical placeholder only - the real PCB layout (Battery_BMS_2S) must move this connector 2 mm too. Picture s1 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 8): CHECK ONLY (no model change) - can the board stack move up inside the concept lid? Each visible internal solid was lifted in steps and tested against the outer skin of lid+base (zero wall allowed). Result: not as the lid stands. First hits: PCIE 52P connector already touches the rear-window pocket floor (0.46 mm3 at y 35.4..35.8, z 36.6..37.3); SOM PCB (54 wide, top z 32.02) breaks into the front SMA pocket floors after +1.25 mm (y -32.5..-30.7, z 33.4); RF shield +2.25 and Board_5 +2.5 hit the rear SMA holes (z 42.25, y 11.8..16). Side walls are NOT the limit (PCB half width 27 vs wall 33.5). The hidden heatsink mock-up PIN_100-M04 tops at z 52.0, roof outer is 56.1. Without mock-up and SMAs the tallest part is J6 at z 45.9. So free height exists only in the centre under the roof; to use it the SMAs + their pockets and the rear window must move up with the stack, and then about 2 mm is realistic (roof wall 2 mm above the heatsink mock-up).
  - 2026-12-21 (late night, 9): PREVIEW ONLY (temporary component made, pictured, deleted; model unchanged, timeline count same). If the stack moves up 2 mm and the base underside is raised by the same 2 mm: overall height 63.2 -> 61.3 mm (z -7.13..56.1 -> -5.19..56.1), centre height 55.6 -> 53.6, plan size unchanged 87 (over wings) x 92, body 67 x 92. Preview raised only the underside sphere; boards, ports, SMA pockets and rear window were not moved in it. Pictures t1/t2 (now) and t3/t4/t5 (preview, grey base) in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 10): DECISION (Jack): keep the board stack where it is, do not move it up. The 2 mm height saving is not taken.
  - 2026-12-21 (late night, 11): three buttons added like the customer feedback design: copies of customer Body31 / Body30 / Body32 (left arrow, centre circle, right arrow; each 9 wide x 9.5 along the slope x 3.5 thick) as bodies CONCEPT_BTN_L / _C / _R in CONCEPT_V0.6_CustLook, base feature CONCEPT_BUTTONS at the end of the timeline. Same x positions as the customer (-12.5, 0, +12.5). They sit ON the floor of Jack's front key pocket, lower edge 1.2 mm above the pocket's bottom edge (z 36.0..44.9). Lid not cut. Open points: (a) the pocket is 1.5 deep and the buttons 3.5 thick, so they stand 2.0 mm above the outer front slope; (b) in the customer file the buttons sit about 4 mm lower on the slope - here they were lifted to fit the pocket, so their centres are about 2.6 mm (along the slope) above the centre of the button board mock-up (Components > button); (c) no holes through the lid to the switches yet. Pictures u1..u3 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 12): front key pocket deepened 1.5 -> 3.5 mm so the buttons are flush: Jack's Extrude2 distance d1897 changed -1.5 mm -> -3.5 mm (rolled to the feature, edited, moved to end; all later fillets/chamfers stayed healthy, lid one solid). New pocket floor is 3.19 mm in front of the button board mock-up (was 5.19); no internal part breaks through. Buttons (CONCEPT_BUTTONS) set down onto the new floor: centre button top is level with the front slope (+0.07), the two arrow buttons are 1 mm thinner in the customer file so their tops are 0.9 mm below it. Buttons now z 34.4..43.4, lower edge 0.4 mm above the pocket's bottom chamfer, centres about 1.7 mm (along the slope) above the button board centre. Still no holes through the lid to the switches. Pictures v1..v3 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-21 (late night, 13): logo + text engraved in CONCEPT_LID like the customer feedback design. Shapes taken from the customer's own lid (Body29 recesses): the "A" mark on the flat roof (x -8.65..12.98, y -2.2..22.75, same place as the customer in the aligned frame) and "DARK 30" on the front roof slope (31.5 wide, rotated 3.7 deg to our slope angle and centred on the slope at y -30.4; customer had it at about y -31). Depth 0.3 mm (customer 0.2). Features LOGO_CUT_TOOLS + ENGRAVE_LOGO_AND_TEXT at the end of the timeline; lid one solid, timeline healthy. Pictures w1..w3 in `views/V0.6_custlook_concept/jack_edit/`.
  - 2026-12-22: comparison document made: `views/V0.6_custlook_concept/compare_feedback/HUBLITE_V0.6_vs_customer_feedback.pdf` (source compare.html + 12 pictures, customer vs mine, same views). Main findings: same footprint 87 x 92; mine +8.6 mm tall (base 8 mm deeper, roof +0.6); wings are tall straight slopes instead of the customer's low stepped ears; USB-C tabs point down (screw below) where the customer's point up; port positions differ; mine has no small front hole, no recessed port panels, no lid screws, not hollowed. Note: Jack saved the Fusion file and moved the three buttons himself (Move1..3: now 12.0 apart, z 36.9..45.9).

## Concept 2 (2026-12-22): customer design stretched to fit - Fusion file HUBLITE_Concept2_V0.6
- New Fusion document **HUBLITE_Concept2_V0.6** (same folder "Reconcept V0.6"), made with Save As from HUBLITE_Recon_V0.6, so it holds everything (boards, customer part, concept 1). Concept 1 (CONCEPT_V0.6_CustLook) is hidden in it, not deleted. The concept 2 work in it is NOT saved yet.
- Component **CONCEPT2_CustStretch**, one solid body CONCEPT2_SHELL (base feature, no timeline). Lid and base are not split, not hollowed.
- FINDING: the customer file is a solid styling model, not a hollow shell (lid and base are solid blocks; union of all customer bodies = one solid). Its split line is at z 22.2 (ours 25.5) and the front/rear port panels belong to the lid. Yesterday's comparison PDF said "hollow shell" and used our split line for the customer - corrected and reprinted 2026-12-22.
- How it was made (customer bodies aligned 0/-5.5/+0.5, all sizes true unless listed):
  1. Height: 8 mm band inserted at z 9.5 (between the curved underside and the ports). Ears cut off and lowered 8 mm so the lugs stay level with the bottom. Overall z -7.1..55.5 = 62.6 high (customer 54.6).
  2. Length: 3 mm band inserted at y 24.5 (flat roof zone, behind the logo, slab stretched smoothly) because the 52-pin PCIe connector came 0.8 mm through the customer's rear slope. Body now 95 long (y -51.5..43.5). Ears not stretched and not moved (same hole pattern as the customer).
  3. Pockets made shallow: side windows (were 17 mm deep, to x +/-17), rear window and all places where a part broke through were filled up to 1.5 mm under the outer faces. Window outlines kept. Customer fin blocks are buried, so 10 new ribs per side were made from the customer's own fin plates (y -18.7..6.3, z 32..49), tops 0.3 under the side face.
  4. Customer port shapes on the front and rear panels filled; ours cut like concept 1: front USB-C (x 9.28, z 16.68), jack dia 7 (x -8.09, z 17.5), rear USB-C (x 12.97, z 16.67), triangle pocket pointing DOWN with M2 pilot hole 6.8 below the port. (Pointing up like the customer does not fit: our USB-C is 3.7 mm higher and the tab would run into the key panel.)
  5. Four SMA pockets (dia 11, floor at x +/-17) + dia 6.6 holes at our SMA positions.
- Fit: all 1380 visible internal solids are inside the outer skin. Only by-design exceptions: 4 SMA bodies in their pockets, 2 antenna plug tips in the SMA holes, USB-C and jack noses in the openings. Wall thickness was not measured everywhere; the rule used is 1.5 mm under the outer faces where material was added.
- Known rough spots: small step at the rear end of each side window (where the 3 mm length band crosses the recess edge); buttons are fused into the shell; no lid/base split; small front hole of the customer removed with the port fill.
- Pictures: `views/concept2_cust_stretch/01..07`.
- Comparison PDF: the corrected one is `views/V0.6_custlook_concept/compare_feedback/HUBLITE_V0.6_vs_customer_feedback_rev2.pdf`. The first file (no rev) could not be overwritten (open in a viewer) and still has the two mistakes - delete it.
- 2026-12-22 (later) **Concept 2B = pure scaling** (Jack: keep every customer shape, change only size). In HUBLITE_Concept2_V0.6, component `CONCEPT2B_PureScale_1.65x1.15x1.25`, body CONCEPT2B_SHELL = union of all customer bodies scaled x 1.65 (width), y 1.15 (length), z 1.25 (height), roof kept at z 55.5, moved 1.5 back. Size **143.5 wide (over wings) x 105.8 long x 68.3 high** (customer 87 x 92 x 54.6; concept 1 is 87 x 92 x 63.2). CONCEPT2_CustStretch (the stretch + shallow pockets version) is hidden, kept.
  - Why so wide: the customer's side windows are 17 mm deep (floor at x +/-17) and our SOM board is 54 wide (x +/-27); the window floor must clear the board, so width needs about x1.65. Tested: uniform 1.2 and 1.4 still cut the SOM board; uniform 1.6 fits; non-uniform 1.65/1.15/1.25 is the smallest found (about 10 tests, not a full optimisation).
  - Fit at 1.65/1.15/1.25 (all 1380 parts checked, SMA + antenna plugs left out because their pockets move with the scaling): 3 small leftovers - LoRa side flex antenna top (82 mm3, in the side window shelf), Bluetooth antenna strip (63 mm3), front battery corner showing in the scaled jack hole (46 mm3).
  - Not solved by scaling: ports, SMA pockets and buttons no longer line up with our connectors/switches (they scale away from them); holes, lugs, logo and buttons are stretched 1.65 wide (round holes become ovals).
  - Pictures: `views/concept2_pure_scale/01..10` (08-10 see-through with boards).
  - 2026-12-22 (Jack: logo and buttons look the wrong dimension) Fixed in CONCEPT2B: the roof logo and DARK 30 text were filled and re-engraved at true proportion (width factor 0.70 of the stretched one = about 1.15 both ways), and the three buttons were narrowed by 0.75 (about 1.24 both ways, each 11.1 wide x 11.2 high) at their scaled positions. Body still 1 solid, same overall size. Left over: a thin frame line around the DARK 30 text (flush within 0.01 mm, an edge only, not a step); button pockets, holes and lugs are still stretched 1.65 wide. Pictures `views/concept2_pure_scale/11..14`.
  - 2026-12-22 (Jack: USB-C, 3.5 jack, button holes and screws also) CONCEPT2B updated: front USB-C opening with its tab and screw hole, rear USB-C opening, 3.5 jack hole, small front hole and the three button pockets were un-stretched in place (width factor 0.76, so about 1.25 x customer size both ways; pockets 0.75). The 4 lid screw bores were re-cut round (dia 8.25 = customer dia 5 x 1.65) with plain round screw heads dia 6.6 (hex socket lost, simple round hole instead). Body 1 solid, overall size unchanged. NOT changed: lug holes, the tilted screw niches in the two front pillars, side-window parts. Small tick lines remain at the top of the outer button pockets. Sizes are scaled look only - they do not match the real USB-C, jack or switch parts. Pictures `views/concept2_pure_scale/15..19`.

## SOM V0.2 narrowed to the new Pi card (2026-12-22) - Fusion file "HUB Lite  feedbackv0.5 (Assembly)"

Unsaved when written. Jack's request: make the SOM carrier the same width as the new Pi card and assemble the two.

- Links broken on `HUB Lite  feedbackv0.5:1` and `HUBLITE_SOM_V0.2:1` (both local now). `Pineapple_mPCIe_Card_V0.2` and `Battery_BMS_2S_V0.1` are still linked.
- SOM carrier PCB cut from 54 to 41.35 mm wide (feature `SOM_width_trim` in component HUBLITE_SOM_V0.2_PCB, sketch `SOM_width_trim_41.35`). Length unchanged, 77.3.
- SOM moved onto the Pi card, which stayed where Jack placed it (PCB underside z 39.99). SOM is turned 180 deg, so the PCIe connector is at the FRONT (y -36 to -26). Card tongue seated in the connector, card 2.77 above the carrier, side edges flush (x -20.5 to 20.87).
- Old `Pineapple-5-MPCIE_card` inside the SOM is still there, hidden.

Open, for the PCB designer:
- 28 SOM parts are now outside the board: 18 fully, 10 partly (2 JST SH 4-pin, TSSOP-8, 3 inductors, R2512, 3 C1210, small passives). Not moved.
- Mounting holes: the two dia 2.2 at the connector-far end are cut by the new edge (half holes), the one at (150.4, -30.8 old SOM coords) is gone. New positions needed.
- The longer Pi card (holes 59.1 from the tongue tip, 24.2 apart) puts its two standoff holes 0.7 and 1.2 mm from the DART mounting holes at the far end. They cannot share and cannot sit side by side. No holes cut yet.

### Later the same day: SOM length cut, battery and button board added (unsaved)

- SOM carrier length cut from 77.3 to 67.52 (feature `SOM_length_trim`): rear edge flush with the Pi card rear edge (y 30.83). The front must stay 5.5 past the Pi because of the PCIe connector. 29 more SOM parts are off the board at the rear (23 fully), including the DF56 26-pin connector.
- `Battery_BMS_2S_V0.1` (still linked) moved into the stack: jack and height as in HUBLITE_Recon_V0.6. PCB z 12.93-14.42, y -40.8 to 11.45; jack tip y -44.83, jack centre x -8.1 z 16.7; front USB-C centre x 9.3 z 16.2.
- New components `Battery_cell_30x40x8_front` / `_rear`: plain 40x30x8 blocks, z 1.69-9.71, y -35 to -5 and 1.26 to 31.28 (Recon V0.6 positions, centred in x).
- New component `Button_board`: plain 40x15x1.6 slab parallel to the customer keys, 1.5 mm behind their rear face.

Open:
- Button board overlaps the SOM front: 46 mm3 with the carrier edge, 15 mm3 with the PCIe connector. Needs about 3 mm, e.g. SOM + Pi moved back.
- Jack and front USB-C do not line up with the customer's front holes (customer: jack x -11.5 z 12.5, USB-C x 8.5 z 12.5).
- Lesson: an occurrence move that is not captured is thrown away when a new component is added. Capture the position right after each move.

### No-battery concept (2026-12-22, later) - Fusion file "HUB Lite_with out batt" (Reconcept V0.6)

Jack saved the assembly under this name and added `MCU_Hublite_Mock_up` (linked). Request: no battery, reposition all boards about 2.5 mm from the wall, modify boards if needed, add SMA connectors. Changes below are NOT saved.

Housing facts measured (customer solid, outer skin): base half-width 35-36 (z 8-20), lid 33.8 at z 24, upper part +-26 from z 27; roof z 55; underside domed, z 6.0 at centre, 2.4 at the ends; front y -46, rear y 42.5-44.5. Side pockets: fin window floor x +-16 (y -15.7 to 14.3, z 29-51); SMA pockets dia 14 at y -25.4 and y 24.0, z 34.0, floor x +-17.

Layout now (world z, all boards level):
- Battery cells hidden. `Battery_BMS_2S_V0.1`: link broken, PCB rear cut 7.75 mm (feature `BMS_rear_trim`, PCB now y -40.8 to 3.7), both JST XH battery connectors hidden. Underside at z 8.5 (2.5 above the underside skin at centre). 3 small parts and the DF56 are off the cut edge.
- `MCU_Hublite_Mock_up` (still linked): behind the BMS on the same level, PCB z 12.45-13.99, y 4.2 to 38.84, centred in x, USB-C face at y 41.3, USB-C underside at z 8.5.
- SOM + Pi: lowered 14.07 in total from Jack's Pi height, 1.0 back, 1.5 to +x (centres the Pi shield). DART underside z 17.2 (0.5 above the MCU's GPS module), SOM PCB z 21.6-23.15, Pi PCB z 25.9-26.85, Pi shield top z 31.1.
- `Button_board`: unchanged, behind the customer keys. No longer touches the SOM.
- New component `SMA_customer_pockets`: 4 SMA bulkhead bodies copied from Recon V0.6, on the customer pocket axes, washer on the pocket floor (x +-17), 2.0 wall.

Clearance to the main walls is 2.5 or more everywhere checked (smallest: BMS PCB front 3.2, MCU rear corners 4.9; jack tip and USB-C face 1.2 from the outer skin as ports).

Still open (needs housing change, boards cannot solve it):
- Pi shield top 2.1 mm stands in the fin window zone (z 29-31.1), 1.5 mm past the pocket floor each side.
- Pi PCB edge is 0.15 mm under the SMA pocket bottom (z 27) and 2.2 under the fin window bottom.
- Rear SMA pair overlaps the Pi shield by 1.1 mm in height (2.7 mm3 each). Front pair is clear.
- Ports: jack centre z 14.1 / USB-C z 13.6 vs customer front holes z 12.5; rear USB-C centre z 10.7 vs customer hole z 14.1.
- Assumption: customer bottom plates (Body39/40/41, up to z 8-10) are treated as removable battery-bay parts; the BMS underside sits inside them.
- 16.6 mm of air between the Pi shield and the inner roof (z 52.5 for a 2.5 wall); the Pi heatsink part is hidden in its source file.

### GPS antenna added, SOM + Pi moved up (2026-12-22, later still; unsaved)

- New component `GPS_Antenna`: 28x28x9.6 patch copied from Recon V0.6, upright in the MCU board's rear-left notch, patch facing the rear wall. x -24.95 to 3.05 (cable tab to 13.05), y 29.95-39.55, z 5.47-33.47. Clears the MCU board by 0.2.
- SOM + Pi raised 16.8 and moved 1.5 back (supersedes the heights above): DART underside z 34.0 (0.5 above the GPS top), SOM PCB z 38.4-39.95, Pi PCB z 42.7-43.65, Pi shield top z 47.9. Roof skin is 7.1 above the shield (4.6 inside a 2.5 wall); 3.7 at the front slope.
- It cannot go higher: the PCIe connector top is 2.2 under the front roof slope and the Pi rear edge is 2.0 from the rear slope; the button board stops it moving forward.

Open after this move:
- All 4 SMAs (customer pocket positions, z 34) now hit the SOM: DART board and parts under the carrier. Rear right 39 mm3, rear left 19, front 3-4 each. The carrier edge also passes through the pocket floors.
- SOM and Pi edges stand in the fin windows (floor x +-16, boards reach -19 / +22.4).
- GPS top corner: 0.5 from the rear slope and 0.2 under the rear-left SMA pocket.
- Lower boards (battery board, MCU) unchanged; about 16 mm of free height between them and the SOM at the front.

### Side fin window made shallow (2026-12-22, evening; unsaved)

Jack: fix the side window and heatsink first, not deeper, wall 2.5 mm from Pi and SOM.

- Housing component `HUB Lite  feedbackv0.5` in "HUB Lite_with out batt" was REPLACED by a fresh insert of the customer file (link broken again). Reason: Claude first edited the wrong feature, which lost references that neither a parameter restore nor undo brought back. The replaced copy had no edits of Jack's (same 130 features and volumes as the customer file).
- Customer features, for next time:
  - `Extrude11` (Sketch11, -10) = the whole upper side recess that makes the upper part +-26 wide. DO NOT change: 8 fillets/chamfers lose their edges.
  - `Extrude15` (Sketch15, -9) = the two SMA pocket areas per side, floor x +-17. Not changed yet.
  - `Extrude21` (Sketch25, -10) = fin window, floor was x +-16. Now -2.6: floor x +-23.43.
  - `Extrude22` (1 mm) = fin base plate; `Extrude23` = fins, 8 -> 1.3 (tips x 25.73, 0.27 below the surface).
  - `Extrude50` (-1) = step in the fin tips. Left at -1; -0.3 breaks Chamfer16 and Fillet40-44 (setting it back heals them).
- All 130 features healthy after the change. Lid body (Body29) opacity set to 0.35 so the boards show.
- SOM + Pi shifted back to x centre (the +1.5 x shift is removed): both PCBs x -20.5 to 20.87.
- Checked: Pi PCB and SOM carrier to the window floor = 2.56 (+x side) and 2.93 (-x side) along the whole window.

Still open: SMA pockets (floor x +-17) - SOM carrier edge passes through them and the 4 SMAs hit the SOM; GPS top corner; ports. Same numbers as above.

## SMA pockets made shallow, SMAs moved out (2026-12-22, Jack's idea)

In "HUB Lite_with out batt" (unsaved):
- Housing `Extrude15` (the four SMA pockets) -9 mm -> **-0.6 mm**. Pocket floors moved from x +-17.03 to x +-25.43. All housing features still healthy.
- `SMA_customer_pockets`: two move features `SMA_out_8.4_R` / `SMA_out_8.4_L` shift the SMAs 8.4 mm outward (bodies now x 15.5..34.8).
- Result: no clash with SOM carrier, DART module or Pi. Smallest gap SMA to carrier 0.42 mm (not 2.5).
- Left over: SMAs still touch SOM parts that hang outside the trimmed carrier edge: C_1210 x3 (rear right, 12.8 mm3), SOT-23-6 (front right, 0.7), C_0805 (rear left, 0.2). These parts must be relocated on the board anyway.
- Note: the customer housing Body29 is a solid block (no cavity), so "wall thickness" behind the pockets is not defined in this model.

## Flat parting line, boards levelled, USB-C openings moved (2026-12-22, Jack; unsaved)

In "HUB Lite_with out batt", housing component, all at the end of the timeline:
- **Parting line flat at z 21.707 on front and rear** (was only on the sides). `SPLIT_UPPER_AT_PARTING` (plane `PARTING_FLAT`) cuts the upper body; `JOIN_SKIRTS_TO_BASE` joins the 2 mm front and rear skirts (z 6 to 21.7, with the port panels) to the base `Body9`. Upper body is now `Body29_upper` (z 21.71 to 55).
- **BMS and MCU boards on one level:** PCB underside z 11.70 for both (BMS +1.33, MCU -0.76). That is 3.7 above the inner floor at the centre (z 8.0, top of the hidden 2 mm bottom plate Body41); the floor is lower toward the ends (about 4.6).
- **USB-C openings moved to the real connectors** by fill and recut (base feature `PORT_MOVE_TOOLS`, combines `PORT_FILL_BASE/UPPER`, `PORT_CUT_BASE/UPPER`); recess, slot, screw tab and screw hole keep the customer shape. Dummy bodies Body33/34 moved with them.
  - Rear (MCU): +9.34 x, -4.18 z. Slot centre now x 9.34, z 9.93. Recess bottom edge z 6.39, only 0.4 above the skirt bottom (z 6.0).
  - Front (BMS): +0.85 x, +2.45 z. Slot centre x 9.35, z 14.95. Its screw tab now reaches z 24.6, so it crosses the parting line; the screw hole (z 20.95 to 22.55) sits on the line.
- Not changed: 3.5 mm jack opening (jack axis now x -8.09, z 15.75). The DF56 26-pin left off the cut BMS edge now touches the top of the MCU PCB (0 gap).
- **Jack opening moved too (same day, Jack):** +3.41 x, +3.25 z by fill and recut (`JACK_MOVE_TOOLS`, `JACK_FILL_BASE`, `JACK_CUT_BASE`); dia 7 opening now centred on the jack axis (x -8.09, z 15.75), top at z 19.25 (2.45 under the parting line). Dummy Body35 moved with it. The LED hole (x -3.0, z 12.5, dia 1.5) was not moved and is now 0.84 from the jack opening edge.
- **Base front and rear faces cleaned (same day, Jack):** `CLEAN_FACE_TOOLS` + `CLEAN_FRONT_REAR_BASE`, `CLEAN_FACE_TOOLS_2` + `CLEAN_VERTICAL_GROOVES`. Seam grooves of the old skirts filled (horizontal at z 6, vertical at x +-21.8 rear and x +-26 front). Rear panel, which was recessed at y 44.5 between the corners, filled out to y 46.0, so the rear face is one plane like the front (y -46.0). Rear USB-C recess is 1.5 deeper as a result. Open: the upper body's rear face is still at y 44.5, so the base stands 1.5 proud at the rear parting line; a small leftover edge-fillet line remains under the rear bottom edge.

## Base shelled (2026-12-22, Jack; unsaved)

Housing component of "HUB Lite_with out batt", end of timeline:
- **Ports removed first:** `PORT_REMOVE_TOOLS`, `PORTS_REMOVED_BASE`, `PORT_TAB_REMOVED_UPPER` fill the two USB-C openings (with recess, tab, screw hole) and the jack opening. Dummy bodies Body33/34/35 hidden. The dia 1.5 LED hole in the front wall is kept. Target positions for re-cutting: rear USB-C slot centre x 9.34, z 9.93; front USB-C x 9.35, z 14.95; jack axis x -8.09, z 15.75.
- **Main cavity from the top** (`BASE_CAVITY_TOOL`, cut `SHELL_BASE_CUT`): wall 2.5, floor 2.5 following the dished underside (floor top z 10.5 at centre, about 8 at the front, 6.2 at the rear corners). Cavity clipped to x +-31.7 (top outline 34.2 minus 2.5), so the leaning side walls are 4.5 thick at mid height; front/rear walls 2.5 (inner faces y -43.4 / 43.5). Cavity volume 74.9 cm3.
- **Wing feet pocketed from below** (`WING_POCKET_TOOL`, `WING_POCKET_OPEN_TOOL`, `WING_POCKETS_OPEN_BOTTOM`): 4 pockets, wall 2.5 (2.8 at the ends), roof about 3.4 vertical, 2.5 wall to the main cavity, material kept around the mounting holes.
- Method: cavity = base body intersected with 25 shifted copies of itself (2.5 mm, 16 horizontal directions + vertical + 8 diagonal), base-feature tool bodies, then Combine cut. Fusion Shell was not used.
- Clash of parts with the new shell: GPS patch bottom is in the floor (z 5.5 to 8.2, 370 mm3); BMS LQFP-48 touches the floor (0.1 mm); jack nose is in the front wall (opening removed). Base volume now 34.5 cm3.
- **Rear slot given back on the base (same day, Jack):** `REAR_SLOT_CUT_TOOL` + `REAR_SLOT_BACK_CUT` recess the rear face of the base again to y 44.5 for x +-21.8, with R3.05 blends out to the corners (y 46.0 from x +-24.7), full height of the base, flush with the upper body's rear recess. No seam grooves. `REAR_WALL_PLUG_TOOL` + `REAR_WALL_INNER_ADD` move the inner rear wall in to y 42.0 (x +-24.3) so the wall stays 2.5 thick. Known: where the blend meets the corner face there is a 0.2 sharp step instead of the customer's R0.5 (Fusion's boolean failed with the R0.5). MCU USB-C face (y 41.3) is now 0.7 from the inner rear wall.
- **Board bosses (same day, Jack):** `BOARD_BOSS_TOOLS` + `BOARD_BOSSES_JOIN`, `BOARD_BOSS_PILOT_TOOLS` + `BOARD_BOSS_PILOTS`. Six bosses dia 5.0, top at z 11.70 (PCB underside), pilot hole dia 1.6 for an M2 thread-forming screw (PCB holes are dia 2.2). Pilot depth 4.0, reduced where the floor is high so 1.0 stays under the hole.
  - BMS (4): (-22.49, -38.06) and (22.51, -38.06) boss height 6.3; (-16.99, -1.49) height 2.0, pilot 3.45; (22.51, 1.51) height 2.5.
  - MCU (2, the board has only two holes, diagonal): (-18.82, 6.69) height 2.2, pilot 3.74; (21.3, 36.34) height 5.8.
  - No board part is within 2.6 mm of a boss. Open: MCU has no support at its other two corners; screw type/pilot size to confirm.
- **Boards and bosses raised 2.5 (same day, Jack):** BMS and MCU PCB underside now z 14.20 (occurrence z translation 14.2 for both). Bosses rebuilt (same feature names) with top at 14.20, pilot dia 1.6 x 4.0 deep on all six. Boss heights above the floor: BMS 8.8, 8.8, 4.5, 5.0; MCU 4.7, 8.3. Lowest board parts: BMS 12.33, MCU USB-C 10.24; nothing touches the floor any more. Board tops: BMS jack 22.8 (1.1 above the parting line), MCU 20.1.
- New port target positions (openings are still removed): rear USB-C slot centre x 9.34, z 12.43; front USB-C x 9.35, z 17.45; jack axis x -8.09, z 18.25. A dia 7 jack opening would reach z 21.75, i.e. the parting line (21.71); the front USB-C recess with its screw tab would also cross it.
- Note: a hidden occurrence `HUBLITE_SOM_V0.3:1` now exists at the origin (inserted by Jack, not touched).

## Lid shelled (2026-12-22, Jack; unsaved)

- `LID_CAVITY_TOOL` + `SHELL_LID_CUT` on `Body29_upper`: wall 2.5 everywhere, open at the parting plane. Lid volume 135.1 -> 32.1 cm3, cavity 103.0 cm3 (x +-31.9, y -43.6..43.5, up to z 52.5; roof 55.0 -> 52.5).
- Method: same erosion as the base (25 shifted copies, 2.5 mm). Fusion's Shell command fails on this body (ASM_LOP_TWK_TOPOL_CHANGE). Five of the directions only worked with the far half of the source filled by a box (wall on that side is what counts). Because of the method the inside mirrors every outside feature: windows, SMA pockets, corner screw recesses, logo and text show as raised copies inside.
- Inner widths: 52 at the lid opening (x +-26.0), 45.8 at the SMA pocket level (x +-22.9), 41.8 between the side windows (x +-20.9).
- Clashes with the lid as shelled (parts to be dealt with, nothing changed):
  - SOM carrier parts on the edges: left edge 3 large parts reach x -25.8 (wall at -20.9/-22.9), DF56C-26S at the rear (y 37.7), small parts right/rear; total 155 mm3.
  - SMA bodies pass through the wall (no holes yet), 344 mm3.
  - Button board PCB 40 wide in the sloped front wall, 304 mm3 (no pad opening yet).
  - GPS patch top rear corner in the sloped rear wall, 171 mm3.
  - Pi: one C_1206 at the rear, 2.4 mm3; mPCIe connector 0.9.

## Lid cavity redone smooth (2026-12-22, Jack asked "why it dont smooth"; unsaved)

The eroded lid cavity above was deleted and replaced (same feature names `LID_CAVITY_TOOL`, `SHELL_LID_CUT`, plus `LID_CAVITY_CORNER_FILLET`, `LID_NOTCH_PLUG_TOOL` + `LID_NOTCH_FILLED`):
- Cavity = plain flat faces, each offset inward from a main outer plane of the lid (exact normals read from the faces): roof z 52.5; front top slope, four top chamfers and rear top chamfer offset 2.5; sides x +-23.53 (2.5 from the x +-26.03 side faces); front slope offset 4.0 and rear slope offset 4.5 (= 2.5 behind the customer front/rear recesses); at the rim y -42.9 front, y 42.0 rear.
- Two steps kept on purpose: a pad behind each side window (inner face x +-20.93, y -18.2..16.8, z above 26.5) so the wall behind the 2.6 deep window stays 2.5; and a shallow side pocket each side under the z 27 shelf (x to +-31.05, y -22.9..21.5, z up to 24.5).
- Four upright inner corners R4. A fillet on all inner edges failed (ASM_BL_NO_VTX_GEOM), so the other inner edges are sharp.
- Walls: roof 2.5, sides 2.5, behind SMA pocket floors 1.9, behind side windows 2.5, front recess 2.5, behind the three button windows 1.5, rear recess 2.5. Lid volume 37.7 cm3, cavity 97.4 cm3.
- A leftover notch in the lid rim (x 8.5..10.1, y -44..-39.3, z 21.7..22.5, from the old front USB tab) was filled.
- Lid rim vs base rim: lid cavity is x +-23.5 at the parting, base cavity x +-31.7, so the lid has an 8 mm flat land each side over the base cavity (outside the side pockets). Front lid inner face y -42.9 vs base -43.4.
- Base cavity NOT redone: it is already mostly smooth and Jack has edited it himself (DeleteFace2..4).
- Clashes with the smooth lid: SOM edge parts 210 mm3 (worst the three large parts on the left edge, x to -25.8, wall at -20.9/-23.5); SMA bodies through the wall 243; GPS patch 362 (rear slope and the solid rim land); Pi PCB rear edge 28.6 (y 32.1..33.3 at z 42.7 in the rear slope); button board 0.1 (touching).

## SOM V0.2 replaced by V0.3 (2026-12-22, Jack; unsaved)

- `HUBLITE_SOM_V0.3:1` (linked, inserted by Jack) placed where V0.2 was: rotated 180 deg about z, translation (26.26, 42.78, 38.42) mm, aligned on the DART module `Pcb` (identical position x -15.2..14.93, y -22.98..32.22, z 35.5..36.85). `HUBLITE_SOM_V0.2:1` is hidden, not deleted. The separate `Pineapple_mPCIe_Card_V0.2:1` stays hidden (V0.3 contains its own Pi card).
- V0.3 carrier PCB is the untrimmed 42.36 x 77.3: x -21.40..20.97, y -34.53..42.79, z 38.41..39.95 (V0.2 trimmed was y -34.18..33.33). Pi card PCB x -21.40..20.98, y -29.03..32.99, z 42.71..43.66. mPCIe connector 0.34 further front than in V0.2. The big Pi module is turned 90 deg in V0.3: x -17.9..13.1, y -19.5..25.5, z 47.9..59.95.
- Clashes of V0.3 with the smooth lid: carrier PCB rear end in the rear slope (y 34.6..39.7 inside wall, PCB runs to y 42.79, i.e. about 8 mm too long at that height), 142 mm3; Pi module through the roof and front top slope (z 49.4 up, module top 59.95 vs roof outside 55.0), 1041 mm3; DF56C-26S rear connector 15.6; small rear parts under 1. The left-edge parts that hit the wall with V0.2 no longer do.
- V0.3 vs other parts: one large left-edge part touches SMA_REAR_L (9.9 mm3); SOT-23-6 touches SMA_FRONT_R (0.1). No clash with GPS, button board, MCU or BMS.
- **SOM V0.3 carrier trimmed like V0.2 (same day, Jack):** in component `HUBLITE_SOM_V0.3_PCB`, `TRIM_REAR_TOOL` + `TRIM_REAR_LIKE_V0.2` cut the rear 9.46 mm off: PCB now y -34.53..33.33 (67.86 long), width unchanged 42.36 (x -21.40..20.97, same as the Pi card; V0.2 was 41.35 wide). The link was already broken (by Jack). Carrier PCB no longer touches the lid.
  - Parts left in place, as with V0.2: 15 parts are now fully off the board behind the cut (DF56C-26S 26-pin connector at y 34.8..37.4, and 14 small R/C at y 35..40.4), 8 small parts straddle the cut edge. DF56C still sits 15.6 mm3 in the lid rear wall; the rest under 1 mm3.
  - Still open: Pi module through the roof (z 49.4 up to 59.95, roof outside 55.0), 1041 mm3.

## Lid now shelled by Jack; heatsink slot pulled out 1 mm (2026-12-22; unsaved)

- Jack replaced Claude's lid cavity (the `LID_*` / `SHELL_LID_CUT` features are gone) with his own `DeleteFace5`, `RemoveFaces1`, `Shell1`, `OffsetFaces1`: Fusion Shell, wall 2.0 (side wall x 26.03 outside / 24.03 inside). The "smooth lid cavity" section above is therefore history only.
- Heatsink slot (side window recess, both sides, y -15.69..14.31, z 29..51): `Extrude21` changed -2.6 mm -> **-1.6 mm**. Slot floor outside x +-23.43 -> +-24.43, inside face (via Shell1) x +-21.43 -> +-22.43, wall stays 2.0. All features healthy. Lid volume 27.39 -> 26.98 cm3.

## Concept wires BMS -> SOM (2026-12-22, Jack; unsaved)

- New root component `WIRES_CONCEPT:1` with two swept bundles, dia 2.5 (stands for 4 thin wires), 3D spline path, vertical exit 3 mm at each end, mid point pulled 3.5 mm inward (-x) for slack:
  - `CABLE_BMS6P_to_SOM4P_front`: BMS JST-SH 6-pin top (20.8, -28.7, z 20.1) -> SOM carrier JST-SH 4-pin underside (18.2, -16.1, z 34.0), length 23.9.
  - `CABLE_BMS7P_to_SOM4P_rear`: BMS JST-SH 7-pin (20.8, -9.6, z 20.1) -> SOM JST-SH 4-pin (18.2, -7.8, z 34.0), length 18.0.
- **Pairing is Claude's guess** (nearest connectors on the same right-hand side; pin counts 6/7 vs 4/4 do not match). Jack to confirm which BMS connector really feeds the SOM. No plug housings modelled.
- The Pi card has no wire connector in the model; it plugs into the carrier's mPCIe slot, so no separate wire was drawn to it.
- Other free connectors not wired: BMS JST-SH 2-pin (13, 1.2), BMS 2x JST-XH 2-pin (battery, +-15, 8), MCU JST-SH 8-pin (-23.3, 23.7), DF56C-26S on BMS and SOM (board-to-board flex).
- Clash: none except the cable ends entering their own SOM connectors.
- **Wires redone as dia 1.0 (same day, Jack):** the two dia 2.5 bundles were deleted; `WIRES_CONCEPT` now holds 10 swept wires, dia 1.0, spline paths.
  - Power, 2 wires per BMS connector, 3 connectors, 6 wires: `PWR_BMS6P_to_SOM4P_front_1/_2` (24.3 long), `PWR_BMS7P_to_SOM4P_rear_1/_2` (17.8), `PWR_BMS2P_to_PI_1/_2` (32.2; from the BMS JST-SH 2-pin at (13, 1.2), up the right side at x 21.7 between the board edge and the lid wall, onto the Pi card top edge at (19.8, 5.2 +-0.6, z 44.6)). Destinations are Claude's guess; the Pi card has no power connector in the model, so that pair just ends on the card edge.
  - RF, one coax per SMA to the four vertical U.FL on the Pi card (x 18.5, y -10.5 / 0 / 10.5 / 21.0, z 44.1..45.0): `RF_SMA_FRONT_R_to_PI_UFL1` (38.2), `RF_SMA_FRONT_L_to_PI_UFL2` (76.7), `RF_SMA_REAR_L_to_PI_UFL3` (64.8), `RF_SMA_REAR_R_to_PI_UFL4` (33.0). Route: off the SMA inner end, down to z 32.5 (under the DART module), across to the right side, up at x 21.7 past the carrier and Pi edges, in to the U.FL at z 45.5. Which SMA goes to which U.FL is also a guess. Left-side coax cross the full width under the SOM.
  - Checks: no clash with lid, base, boards or each other, except each coax start touching its own SMA end (0.1 mm3). Tight spot: wires at x 21.2..22.2 next to the heatsink-slot inner face at x 22.43 (0.2 gap) and the board edges at x 20.97. Real 1.13 coax needs a bend radius around 5 mm; the corners here are about 2 mm.

## SOM V0.3 replaced by V0.4 with new Pi card V0.3 (2026-12-22, Jack; unsaved)

- `HUBLITE_SOM_V0.4:1` (linked, inserted by Jack; carrier `HUBD44D_PCB`, contains `Pineapple_mPCIe_Card_V0.3`) placed exactly where V0.3 was: rotated 180 deg about z, translation (26.26, 42.78, 38.42) mm; DART module `Pcb` lands on the identical position. `HUBLITE_SOM_V0.3:1` is hidden, not deleted (V0.2 and the loose Pi V0.2 stay hidden too).
- V0.4 carrier is already short in its own file: x -21.4..21.0, y -34.5..33.0, z 38.4..39.9, so no trim was needed and no parts hang off the rear. Pi card V0.3 PCB y -29.0..30.1 (2.9 shorter at the rear than V0.2), z 42.7..43.7.
- Same positions as V0.3, so the concept wires still land: two JST-SH 4-pin under the carrier at (18.2, -16.1) and (18.2, -7.8); four U.FL on the Pi at x 18.5, y -10.5 / 0 / 10.5 / 21.0.
- New on V0.4 carrier top: Molex Pico-Lock 12-pin on the left edge (x -20.9..-14.5, y -11.6..11.0), DF56C-26S moved onto the right edge (x 17.4..20.1, y 2.5..15.2), microSD at the rear (y 20.5..32.0), two EVQP7A switches right rear, four M2 standoffs (MAC8 TH-1.6-1.5-M2).
- Clashes: `PIN_211_Heatsink` (x -17.9..13.1, y -19.5..25.5, z 47.9..59.9) through the lid roof, 1041 mm3 (roof outside z 55.0); one SOT-23-6 touches SMA_FRONT_R (0.1). Nothing else: no clash with lid walls, GPS, button board or the wires.
- **SOM V0.4 + Pi stack moved 1.0 mm to the rear (same day, Jack: "move these boards to the right a bit" on a side section):** `HUBLITE_SOM_V0.4:1` translation now (26.26, 43.78, 38.42). Carrier y -33.5..34.0; mPCIe connector front face y -33.0. Limit found by trial: at +2.0 the carrier rear top edge enters the lid rear slope (inner face y 34.6 at z 39.9), so 1.0 leaves 0.6 mm there; at +3.0 the Pi card and SIM/microSD socket also hit.
- `WIRES_CONCEPT` rebuilt with the SOM/Pi ends shifted +1.0 in y (same 10 wires, same names). No clash with lid, boards or each other; coax starts still touch their own SMA ends (0.1 mm3). No clash of V0.4 with the lid except the heatsink through the roof (unchanged).

## Lid bosses for the SOM/Pi stack (2026-12-22, Jack; unsaved)

- `LID_BOSS_TOOLS` + `LID_BOSSES_JOIN`, `LID_BOSS_PILOT_TOOLS` + `LID_BOSS_PILOTS` on `Body29_upper`. Four bosses hang from the lid inside down to the four holes Jack circled (positions after the +1.0 y move):
  - Front pair on the carrier top (z 39.94), carrier holes dia 2.2 at (-18.24, -31.02) and (16.76, -31.02): boss dia 4.5 (kept 0.25 clear of the mPCIe connector body), about 6 long, up into the front top slope (inner z about 46); pilot dia 1.6 x 4.0.
  - Rear pair on the Pi card top (z 43.66), holes dia 2.6 at (-13.11, 31.08) and (12.84, 31.08), over the carrier's M2 standoffs (MAC8 TH-1.6-1.5-M2): boss dia 5.0, merges into the rear slope, up to the roof inside (z 53.0); pilot dia 1.6 x 3.0.
- Each boss is a cylinder clipped to the lid cavity, so nothing shows outside. Lid volume 26.98 -> 27.33 cm3, one lump. No clash with V0.4 parts, wires, SMA, button board or GPS.
- Open: screw concept is Claude's assumption (M2 thread-forming screw from below into the pilot). The rear holes already have M2 threaded standoffs under the carrier, so the real fixing there may be a screw from the lid side or a longer screw from below; the front bosses clamp the carrier only, the rear ones clamp the Pi card onto its standoffs.

## Local room for the GPS antenna (2026-12-22, Jack; unsaved)

GPS patch stays where it is: x -24.95..3.05, y 29.95..39.55, z 5.47..33.47 (28 x 9.6 x 28 upright; the occurrence bounding box wrongly reports x to 13.05). It cannot shift in +x: the MCU PCB notch edge is at x 3.2 (0.15 gap). Pocket = antenna + 0.5 all round (x -25.45..3.55, y 29.45..40.05), wall 2.0 added outside only where the pocket breaks the old wall.
- Lid (`GPS_LID_BUMP_TOOL` + `GPS_LID_BUMP_JOIN`, `GPS_LID_POCKET_TOOL` + `GPS_LID_POCKET_CUT`): pocket up to z 34.0. Outside this makes a box-shaped bump on the rear slope: rear face at y 42.05 (still 2.45 inside the y 44.5 rear face), flat top at z 36.0, x -27.45..5.55; on the left side a small bump to x -27.45 at the rear end of the rear-left SMA pocket (y 29.3..33) and at the rear-left corner. Bump edges are sharp (no fillets yet).
- Base (`GPS_BASE_PAD_TOOL` + `GPS_BASE_PAD_JOIN`, `GPS_BASE_POCKET_TOOL` + `GPS_BASE_POCKET_CUT`): floor pocket down to z 5.0 (0.47 under the antenna), floor 2.0 thick under it, so the underside gets a flat pad at z 3.0 (x -27.45..5.55, y 27.45..44.0), up to about 2.5 proud of the dished underside; still above the feet (lowest point of the base z 0.36).
- Checks: GPS vs base and lid clash now zero (was 370 and 118 mm3); walls 2.0 around the pocket (rear 40.05 -> 42.05, left -25.45 -> -27.45, top 34.0 -> 36.0, floor 3.0 -> 5.0); lid and base each one lump; all new features healthy.
- To review: the rear-left SMA nut (hex to y 29.1) now has the side bump starting at y 29.3; SOM underside parts start at z 34.0 directly above the pocket top.

## GPS bump and pad removed, outer shape restored (2026-12-22, Jack: keep the shape; unsaved)

- All eight `GPS_LID_*` / `GPS_BASE_*` features deleted. The section "Local room for the GPS antenna" above is history only. Base 35034 mm3 and lid 27331 mm3, same as before that step. Rule from Jack: do not change the outer shape to make parts fit.
- The antenna is not moved and clashes again: base 370 mm3, lid 117 mm3.
- Correction: the GPS occurrence box reaching x 13.05 is not an error, it is a dia 1.5 cable stub (x 3.05..13.05, y 29.95..31.45, z 18.72..20.22).
- Why 28 x 28 x 9.6 cannot stand upright at the rear inside this shape: outer underside at the antenna front edge is z 5.64, lowest SOM part above is z 34.41, so 28.8 total for 28 of antenna plus floor. The rear slope outside is y 40.06 at z 33 (39.36 at z 34.5) against antenna rear y 39.55, and the MCU PCB edge at y 29.71 stops it going forward.
- Trial boxes (boolean against housing, MCU, BMS, SOM V0.4, SMA, wires, button board; nothing built), both free of clashes with no housing change:
  - upright 25 x 25 x up to 7: x -21.9..3.1, y 30..37, z 8.3..33.3
  - current 28 x 28 x 9.6 lying flat between MCU and SOM: x -14..14, y 11.5..39.5, z 19.5..29.1, also clear with 0.5 all round. Under the SOM/Pi boards, so poor sky view for GPS. Cable stub and holder not checked.

## New housing for the 28 x 28 x 9.6 GPS antenna (2026-12-22, Jack: "still need this antenna, build new housing"; unsaved)

- New root component `HOUSING_GPS_LONG` with bodies `LID_LONG` (29.1 cm3) and `BASE_LONG` (37.1 cm3). Old housing `HUB Lite  feedbackv0.5` is hidden, not changed.
- Same design, 7.0 mm longer at the rear only: y -46.0..53.0 (99 long, was 92). Width 87 over the feet and height unchanged; front, SMA scoops, heatsink slots, feet and mounting holes in the same places.
- Method: lid cut on a plane parallel to the rear slope (0.906 y + 0.423 z = 44.0, behind the scoops), rear end moved 7.0, gap filled by sweeping the cut section along y. Base cut at y 38.23. Dished underside and inner floor continued with the same sphere (R 193), flattened at z 0.36 so nothing hangs below the feet. Logo moved 3.5 to stay centred on the longer roof. Bodies are base features (no editable sketches/shell).
- Walls: lid 2.0 to 2.2, base 2.5. Base has the six board bosses, lid the four SOM/Pi bosses, same positions and pilots.
- `GPS_Antenna` moved to y 33.3..42.9, z 7.75..35.75 (x unchanged -24.95..3.05): stands behind the SOM. No clash with housing (also clear with 0.2 all round) or with any board, SMA or wire. No holder yet.
- Clashes left, all also in the old housing: heatsink through roof 1011 mm3, button board in front wall 112, SMA bodies (no holes), 3.5 jack nose (opening not cut).
- Open: MCU USB-C face y 41.3 is now 7.7 from the inner rear wall and 10.2 from the outside (was 0.7 / 3.2), so the rear USB-C needs the MCU moved back, a deep recess or an extension; antenna limits the MCU move (PCB edge y 29.71, antenna front y 33.3, so about 3 mm). Small straight ledge, about 0.3, on the lid side just above the parting line at y 38..43.

## Housing V2 for the GPS antenna: steeper rear slope + deeper base (2026-12-22, Jack: 99 mm "too big"; unsaved)

- Replaces the 7 mm longer housing above (`HOUSING_GPS_LONG` deleted). New component `HOUSING_GPS_V2`, bodies `LID_V2` (29.5 cm3) and `BASE_V2` (37.6 cm3). Jack's old housing is hidden, not changed.
- Length back to 92 (y -46..46), width 87. Rear slope 12 deg from vertical instead of 25, turning about the rim at y 46, z 25; R8 corners, roof chamfer, window recess and screw holes rebuilt to match. Base 3.0 deeper: bottom z -2.64, total height about 57.6 (was 54.6). Feet and mounting holes move down 3.0 with the bottom.
- `GPS_Antenna` now x -24.0..4.0, y 30.0..39.6, z 5.4..33.4, clear by 0.15 to the housing, no clash with boards or wires. No holder yet.
- MCU moved +1.0 in x to clear the antenna; its two bosses and the USB-C moved with it. Boards stay at z 14.20, so base bosses are 3.0 taller.
- Walls about 2.0 to 2.2 lid, 2.5 base; thinner locally at the antenna corner beside the rear left SMA scoop; thick (4 to 5) at the rear lid corners.
- Clashes left, all from before: heatsink through roof, button board in front wall, SMA holes and 3.5 jack opening not cut, BMS JST-XH touching the MCU (about 2 mm3). Bodies are plain solids (base features).
