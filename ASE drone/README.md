# ASE drone: status handover

**CAD workflow:** concept bodies first (CONCEPT_*, no timeline), Jack picks from screenshots, then detail. Full method: `../Fusion MCP/README.md`, "CAD workflow for every project".

This file records where the ASE drone design stands, so work can carry on from another computer. It is updated after every change.

**Last update:** 2026-12-23

## Where the CAD lives

- **Fusion 360 cloud doc: ASE_mainframe.** It is the only working file; make no extra docs or variants.
- **Last save (checked 2026-12-23):** cloud version 21, saved, timeline 128 items ending with "ESC cover Visor bodies". Warnings only on the groups (as before) and RemoveFaces5 (item 43). Visible: ESC cover Visor (round 6) and Charging pad; everything else has its eye off. Front arm ribs: only "Front arm rib 2" and "3" are in the timeline (rib 1 is gone). arm part:1 is still the old arm set and does not reach the frame sockets; the round-3 hub (HUB_P / HUB_P*) is not in this doc.
- **Axes:** Y up, +Z forward, +X = left. The Fusion API works in cm.
- **This folder** holds:
  - `ArmClamp_Half.step`, the CNC part file
  - `ArmMount_machining_notes.md`
  - `prop_placement_research.md`
  - screenshots of each step

## What the drone is

- Quadcopter that works from a **landing dock**, so the arms are **rigid and never fold**.
- **Frame:** "Mainframe", SLS-printed **PA11** (Jack: "sps 3d print pa11pro"). Also FRM-front, FRM-back and FRM-lower plates.
- **Canopy:** "upper canopy (1)", a linked part. Its source file has history errors, so it cannot be edited here.
- **Battery:** AMITA 6S in its case. It fills the whole battery bay, so nothing can be routed through there.
- **Cameras:** stereo cam at the front and a camera at the rear, about 90° diagonal FOV. A little prop in the picture is acceptable.
- **ESC:** one 4-in-1 ESC in the **front ESC bay**, under the stereo cam (bulkhead at about Z -68).
- **Motors and props:** Sunnysky 2806 motors with EOLO 12x5 props, prop tip radius 153.7 mm.

## Arms: Jack's update 2026-12-17

- Rods stay **carbon Ø16/14**, lengths now **150 / 130 mm** to start with (replaces 185/186 below).
- The fixed arm part uses the folding version's frame mount (see requirement 4).

## Arms (previous design, superseded where it differs)

- **Rods:** carbon Ø16/14. Cut lengths are **front 185 mm, rear 186 mm**. All rod axes are at Y -4.93 and horizontal; the rear arms are level with the front.
- **Clamp:** **ArmClamp_Half**, 6061 CNC, one identical part used 8 times (2 per arm).
  - 36 mm long, 19.4 g each.
  - Ø16 bore with 28 mm of rod engagement and a Ø9 wire channel.
  - 4× M3x12 screws clamp the two halves together.
- **Assembly order:**
  1. Clamp the rod between 2 halves on the bench, setting the motor roll angle in a **jig**.
  2. Slide the finished arm straight onto the frame pad.
  3. Fix it with 4× M3x12 screws running parallel to the rod into M3 heat-set inserts in the PA11 pad. A Ø13.8 spigot seats in a Ø14.2 counterbore to locate it.
- **Insert torque:** only 0.15–0.2 N·m, or use M3x8 inserts. Pull-test PA11 coupons first.
- **Strength:** checked for 2 kg at the prop tip. Insert pull-out has a safety factor of about 4.9; PA11 bearing has at least 4.2.
- **Props:**
  - Tip gap front-to-rear is about 32.7 mm (target ≥ 30).
  - Prop to body is 33.6 mm at the front and 44.4 mm at the rear.
  - The props are within the cameras' FOV margin.

## Frame pads (round 2, saved)

- The old frame tabs are removed. Each arm bolts to a flat pad blended into the side wall.
- The rear gap between the pad and the frame floor is filled.
- The rear-deck lip is trimmed, so the rear arm installs with 1.4 mm clearance.
- The pads are lightened only off the load path, about 3.4 g in total. Jack's rule: frame strength must not drop.
- **Front wire exits:** a Ø10 path with smooth bends from the front pads down into the front ESC bay.

## New requirements (Jack, 2026-12-17 evening)

1. **Rear arms at front-arm level.** Move the rear arms up to the front arms' height on both sides. The +X rear socket is already raised by Jack; the -X side and the arm parts themselves still need to follow.
2. **Dock charging.** The drone works with Jack's company landing dock and charges there. Run + and - leads from the battery BMS to charging pads outside the drone, planned around the front. Claude to suggest the layout.
3. **New landing gear for the dock's centering system.**
   - The dock has 4 pusher bars (one per side) that push the landed drone to the centre.
   - The bars ride on rods in 4 slots in a pinwheel layout on the landing floor.
   - Risk: if the drone lands off-centre, a foot can drop into or catch on a slot while it is being pushed, and jam.
   - Current gear: 4 small square pads under the bottom plate (2 front, 2 rear).
   - Pictures: dock_sketch.png and landing_gear_now.png in this folder.

4. **Arm mount = same as the folding version (Jack, 2026-12-17).** The previous drone of this model has folding arms whose mount parts are CNC. ASE arms are fixed, but must use the **same mount on the drone frame** as the folding version. The new fixed arm part is CNC too, and must be easy to assemble and to manufacture. (This supersedes the ArmClamp_Half clamshell + flat frame pad idea; Jack's FixedArm doc is the starting point.)

## Jack's answers (2026-12-18)

1. Side styling: use the **mix A + B + C** on the +X side. **No mirror yet**; mirror to -X only after everything is finished.
2. Logo: **owl logo**, not "ASE" (file to come from Jack).
3. Dock: no real size or CAD yet, so design freestyle with assumed numbers (state them).
4. Arm: Jack's **FixedArm** doc is active and partly edited by him. **Keep the look of the arm hub.**
5. Rods Ø16/14, **front 150, rear 130** (confirmed).
6. The dock pushers touch **all 4 sides** of the drone. Charging contacts tentatively on the **front** side, **2 pads (+ and -)**. Jack has the charging panel parts open in Fusion (CHARGER_SPRING_F_V0.1, axonv3_bms_pannel_v1.1, BMS_6S_Axonv3_F042_v1.1).
7. The pink accent can be **one part with the mainframe** (no separate cover).
8. After the survey (survey_arm_charging_gear.md: 150/130 puts the props about 15 mm into FRM-front/back and gives only an 11 mm front-rear tip gap): **keep the front rod at 150 and adjust its angle; the rear rod may be longer and its angle adjusted too.**
10. **Arm layout C chosen (2026-12-18):** all 4 arms identical: hub 35°, rods 150/150, and a **new CNC motor mount that holds the motor 25 mm beyond the rod end** (with the motor at the rod end no angle gives 10 mm prop-to-body clearance). Prop-body 11.8 front / 28.4 rear, tip gap 31.2, thrust centre about 19 mm ahead of the assumed CG. One hub, one rod, one motor mount. Calc: `modelling approve\2026-12-18_fixed-arm\calc\`. A real mass/CG estimate is still to come.
38. **ESC cover Visor + underside slots APPLIED to Jack's model (2026-12-18, not saved, awaiting reviewer):** `modelling approve\2026-12-18_esc-cover-visor-APPLIED\`. New root component "ESC cover Visor (round 6)" (timeline 126 -> 128: component + base feature "ESC cover Visor bodies"): ESC_cover_visor 20.33 cm³ / 20.94 g PA11 (1 lump/1 shell), marks, UHMW tapes, 4 M2 screws + inserts; Jack's "ESC cover:1" eye off. 10 underside slots 1.6 x 6.4 (cavity extended forward to Z -22), shoulder tips broken 1.0. Vent 831 mm² (today 755); total 22.6 g (-13.4 g vs Jack's solid block); push face Z -19.00, 402 face 0.705 behind; contacts h 31.0; slide-off 0.5-40 clear; only overlaps = intended PCB keys 5.29/5.66 mm³ + 0.005 side-cam face contacts. Undo: delete items 127-128, eye on ESC cover:1. **v2 (after the review):** UHMW tapes deleted (Jack), recesses filled (bare PA11 push face 567 mm² at Z -19.00), shoulder-corner tooth and 0.45 fin removed; cover 20.40 cm³ / 21.01 g, total 22.61 g; all checks unchanged; pictures *_v2. **v3 (Jack, sloped underside):** pad underside one plane 12.2 deg from push face h 21.75 (rise 3.39, limited for 1.5 under pockets) to Jack's floor front edge Z -34 h 18.5, then his floor (8.5 deg, not cut) to the lip tip; notch gone; cavity floor follows (2.0), extension dropped; bottom corners C1.5; marks moved to shoulder fronts; 12 underside slots 1.6x4.9 through the slope. Cover 19.42 cm³ / 20.00 g, total 21.60 g; push face 420 mm²; vent 825 mm²; 402 0.705 behind; all interference/slide-off/timeline checks unchanged; pictures *_v3. **v4 (current, Jack: smooth bottom, no marks, one straight line):** underside one plane 10.85 deg from push face h 21.75 to the lip tip Z -43 h 17.15 (copy of Jack's floor trimmed 0.13-0.38, re-thickened inside to 1.5); fillets R2.25 sides, R1.0 pad rear corners, R0.6 front-bottom (band limit); marks deleted; 12 stadium slots. Cover 19.28 cm³ / 19.86 g, total 21.46 g; push face 380 mm²; vent 817 mm²; lip still bears on FRM-lower; checks unchanged; pictures *_v4. v4.1: inside floor thickening extended to |X| 33 (floor >= 1.5 vertical full width); README has push-face wear limit 0.2 + bench test.
37. **ESC cover "cool" options (2026-12-18, concepts, not reviewed):** `modelling approve\2026-12-18_esc-cover-cool\` (06_comparison_sheet.png). A Visor (recommended), B Chevron bay, C Twin rails (most vent area 819 mm² vs today 755). All ~21 g (+7.8 g vs the original cover, -13 g vs Jack's solid block), shelled, keyed, 2 x M2 + inserts per board. Finding: Jack's 402 faces stand 0.05 in front of his block, no hard stop -> push face moved to Z -19.00 (0.79 mm compression). Dock: contacts h 31.0, pads h 27.1-34.9, pin X 0 h 31, pod <= h 41; the old low Y bar (h 2.8-10.8) no longer meets a front push face (dock front pod must push at the cover face).
36. **Jack revised the pad position himself (2026-12-18, saved, timeline 126):** his own "Charging pad:1" with two CHARGER_SPRING_F_V0.1 boards at X ±21.5, PCB Y -85.5..-70.5 (centre Y -78, **11 mm higher than round 5**, about h 31 above the dock floor), contacts at Z -19.7; his ESC cover now has Body1 + Body2 (his extrude/split); our round-5 component is hidden. Asked for a new cool-looking ESC cover around this position -> options in `modelling approve\2026-12-18_esc-cover-cool\` (concepts).
35. **Charging pad APPLIED to Jack's model (2026-12-18, not saved):** new root component "ESC cover twin charge pad (round 5)" (timeline 110 -> 112: component + base feature "Charge pad round 5 bodies"), 16 bodies (ESC_cover_twin_pad 24.25 cm³ PA11 pink, + / - boards with 402 blocks, contacts, M2 screws/inserts, TVS/ID, UHMW tapes, +/- marks). Jack's original ESC cover (Mainframe:1 / ESC cover:1) is only HIDDEN. Undo = delete the component, show the old cover. Pigtails, CPB, XT60H, gear still concept-only. Folder `modelling approve\2026-12-18_charging-pad-APPLIED\`.
34. **Charging pad round 5 (twin boards in the ESC cover), 2026-12-18:** `modelling approve\2026-12-18_charging-pad-twin-esc-cover\` (20 pictures). + board X -21.5, - board X +21.5, contact centre h 20, guide slot X 0 between them; keyed (+ chamfer corner, - notch), engraved +/-; new cover = Jack's cover with the lower slope turned into a faceted bumper (X ±41.5, h 6-33.5, push face Z -20), one SLS part, +11.4 g cover, +23.4 g vs today. 14 AWG pigtails. NOT reviewed yet (paused for usage). Arm round 3 mechanical review: GO WITH FIXES, recommends option (c) 166 mm rod pushed to s 18 (motors do NOT move; grip 22), M3 seats +0.5 deep, socket walls 3.0 (3.5 top where possible), equal pockets, wire-edge protection.
33. **Paused to save usage (2026-12-18 evening), restart next session:** (a) landing gear on the **4 OLD pad slots** of FRM-lower (Jack's screenshot `C:\Users\asus\Downloads\Screenshot 2026-12-18 165906.png`): study A5 vs A4 (round 2 found the pads weak: 1.0-1.2 plate, small bosses, FRM-lower on 6 x M2 with a front air gap; with FRM-lower changes allowed it may work) -> folder `modelling approve\2026-12-18_landing-gear-old-slots\`; (b) **exploded view of gear round 4** with a numbered parts list -> `...landing-gear-round4\exploded\`; (c) arm round 3 CNC review (stopped; mechanical review kept). Open arm questions for Jack: extra screws (a retainers / b move onto grip (rec.) / c 166 mm rod), tab arrow meaning, 0.5 N.m, walls 2.5 vs 3.0 top/bottom, SUS304 vs Ti.
32. **Fixed arm round 3 phase 2 (Fusion), 2026-12-18:** `modelling approve\2026-12-18_fixed-arm-round3\fusion\` (24 pictures) + README "Phase 2". HUB_P + HUB_P* (exact mirror), 14.7 g each, hub 29.4 g; ends at s 40 (red X removed); grip 14.5 mm, 2 grip M3x22 + nut at s 32.75 at 0.5 N.m (roll 4.0 N.m, pull 500 N, hoop 73 MPa); Jack's 2 extra screws at s 20 / s 7 are snug retainers only (beyond the rod end); uniform Ø16 bore, rod depth by jig; tongue resized (0.15/side + chamfers), tab holes already matched within 0.01; 2 webs collar-flange added. Socket walls 2.5 outward (front rear-side stays 1.25 near the battery case; corner trimmed for the ESC cover, 0.48 left), +4 g/drone; 50 N vertical case 101 -> 44 MPa. Reviews running (files only).
31. **Jack, 2026-12-18 (charging pad):** go the round-2 way (402 board in a front face) but **add a second board side by side** and **merge the pad carrier into the pink ESC cover, keeping its styling** (one SLS part). Reading: board 1 = all +, board 2 = all - (EE's preferred layout: 2.7 A/contact at 16 A, no short on a shift/rotation). Concept running: `modelling approve\2026-12-18_charging-pad-twin-esc-cover\` (after the arm agent leaves Fusion).
30. **Side styling APPLIED to Jack's model, +X side only (2026-12-18, not saved):** ASE_mainframe timeline items **109 "SIDE STYLING +X (round 5)"** (base feature, 7 bodies: A facets, badge plate, original Avilon logo, B collar/ribs, C panel + hex pad) and **110 "SIDE STYLING +X join"** (Combine into Body1). Body1 135010.23 -> 136403.03 mm³ (+1.43 g). Remove = suppress/delete 109 + 110. Folder `modelling approve\2026-12-18_side-styling-APPLIED\`. Note: A_facet_lower to FRM-lower is 0.90 (at the limit): recheck in the Mainframe/FRM-lower revision. -X mirror (logo flipped to face forward) still to do, last. **Update (Jack): B removed from item 109 (6 bodies left; Body1 = 136304.44 mm³, 1 lump; join healthy) and ASE_mainframe SAVED on Jack's request, 2026-12-18. Mirror to -X after the Mainframe revision.**
29. **Jack, 2026-12-18 (arm, after the round-3 study):** **Option B (two-half hub) chosen, with changes** (markup: `modelling approve\2026-12-18_fixed-arm-round3\jack_markup_2026-12-18_optB.png`): remove the outboard end beyond the clamp (red X); add more screw holes (2 more, at the orange circles, inboard side); move the Mainframe joint tabs to match the socket dimensions; make the tube bore uniform (one diameter, no step); **both halves identical (one part, machined from one side) so two of them assemble into a hub and the same part fits all 4 arms.** Socket walls **2.5** (all round). Tab screw holes **keep Ø2.5/2.6** (no opening). Identical halves are geometrically impossible with the 35° rod (a half flipped puts the groove at -35°), so Jack chose a **mirror pair: HUB_P + HUB_P* (exact mirror, one CAM program mirrored); every arm = 1 P + 1 P*, same pair on all 4 arms.**
28. **Landing gear round 4 (A4), 2026-12-18:** `modelling approve\2026-12-18_landing-gear-round4\` (38 pictures). Every round-3 review item answered. Beam lands pass through windows in FRM-lower and bear on spot-faced Mainframe boss faces (no PA11 in the clamp); solid 9.3-wide clusters; caps by one vertical M2.5; rear yoke 7 deep; real 20 A MINI fuse in Keystone clips; CPB on the ESC stack screws with PC insulator; 87 mm pigtail; 0.8 compression + jig. ESC cover lip bears on FRM-lower, so its 4 x M2 are fine for the dock push. Body raised 0.5 (plate bottom h 13.5). Gear about 160 g (trims to ~152). Cones: cameras 54.2° (need 50), ToF 47.7° (need 36.5). Mainframe changes (clusters, skirt 1.1 -> 2.0, -X rear socket raise, XT60 tie bridge) should go into ONE revision with the arm socket thickening + one FEA. Verification review GO WITH FIXES (`review_verification.md`); its N1 (sole ramp/tongue were not modelled, script bug) and m1 (CPB holes to the real Hobbywing pattern X ±15.25, Y -44.72) are fixed and re-pictured (31/32 sole sections). Concept ready for Jack's approval; before the Mainframe reprint: skirt 2.0 + FEA + warm coupon (N3).
27. **Arm round 3 study (paper, 2026-12-18):** `modelling approve\2026-12-18_fixed-arm-round3\`. Options: A one piece 3 setups 37.8 g; **B clamshell (split on the rod axis, mirror halves, 2 setups each, 2 x M3 clamp) 33.0 g, recommended**; C base + cap 40.2 g. Socket walls 1.73 -> 3.0 top/bottom, ~1.3 -> 2.5 sides, grown outward (+4.5 g/drone), crash stress about 3x lower. Waiting for Jack's pick, then phase 2 in Fusion.
26. **Jack, 2026-12-18 (logo):** original Avilon bird at 35.6 x 21.8 on a 38 x 24.2 badge (round 5, `modelling approve\2026-12-18_side-styling-original-logo\`). Finish **black-on-black** (same material/colour as the frame, no paint). **When mirroring to the right (-X) side, flip the logo so the bird faces forward on both sides.** Also: down cameras' 90° FOV is **diagonal**; the pink ESC cover is held by **4 x M2 screws at its sides**.
25. **BMS location (Jack + model, 2026-12-18):** the BMS is in the battery shell: `battery_case_AMITA_6s:1/BMS_6S_Axonv3_F042_v1.1` (in-house Axon v3 BMS, STM32F042-class MCU), a 50 x 50 board across the FRONT end of the pack (Z -79..-69, facing the ESC bay), with 2 Infineon PG-HSOF-8 (TOLL) MOSFETs that read as back-to-back charge/discharge FETs = common-port. Button + BMS panel + light guide at the rear (Z -204..-195). So the pack output (and the PDB battery pads) is after the BMS FETs: charging via the PDB pads goes through the BMS protection. BMS firmware, charge enable/current limits and the dock-side checks (probe, pre-charge, trip, bar lock) are handled by Jack's team: **our scope is hardware only** (contacts, chin, wiring, protection board placement, mechanics). Both charging blockers are closed from our side.
24. **Jack, 2026-12-18 (gear round 3):** the cross beams may bend in a very hard (1 kN) corner drop: keep the 5 x 8 beams as a cheap fuse. **Screws: SUS304 stainless** (not Ti; gear about 147 g, over the 140 target, accepted by implication). FRM-lower screws are **M2 thread-forming**: confirmed. The sensor openings (stereo-holder recess, FRM-lower ToF window) that clip the down cones were **not** opened by Jack yet: still to do.
23. **Jack, 2026-12-18 (arm):** **thicken the Mainframe arm socket walls** (no longer accepted as the crash fuse). **Revise the hub look: still too hard to CNC; 2 pieces allowed** if that makes CNC easy. Arm round 3 = easy-to-CNC hub options + thicker socket, plus the round-2 review fixes (long pinch slit, pinch only, no plug pocket).
22. **Jack, 2026-12-18 late night:** rods **158.5 mm** confirmed (replaces the 173 in item 14). Rod held by **pinch only** (no glue; lengthen the slit per the review). Tube: **16 mm OD** (folding version's; supplier unknown), phase current unknown. **Logo: the ORIGINAL Avilon bird, only resized to fit the badge** (not V1/V2/V2-sharp); Jack accepts the print quality (thin tips may not print). Fusion free again after Jack added the down stereo/ToF. **Motor wires: no connector at all, soldered straight to the ESC** (no MR30, no bullets; a rod/arm swap means desoldering at the ESC, and the bare leads pass through the rod and the Ø12.5 hub passage).
21. **Fixed arm round 2, 2026-12-18:** folder `modelling approve\2026-12-18_fixed-arm-round2\`. Hub option 2 at 30.0 g. **Rod length is 158.5, not 173** (old seat rod stop: motor axis = stop + 16.04; confirmed by the reviewer in CAD; item 14 and calc\arm_geometry_calc.md say 173 and must be corrected once Jack confirms). Both reviews GO WITH FIXES: pinch slit too short to clamp (lengthen to ~s 27.5, M3 mid-slit or 2 screws, or rely on the bond); zero-thickness wall between the wire chamber and the +t notch (start notch at s 25.5); CNC op order (side ops first, hold by own threads) or quote 3+2; key hole drilled in the jig; rear arms need a mirrored rod build; bullets instead of MR30; cut tap with Ø2.05 for M2.5; arm mode may hit 1P and 2P (RPM filter both, tap test). First test: measure 10 folding-version tubes and dry-fit in the old seat before quoting.
20. **Jack, 2026-12-18 night: the drone has a DOWN-facing lidar and a down stereo camera, FOV about 90°.** The landing gear (skids, cross beams, saddles, charge wiring) must not block either cone (use a 45° half-angle plus a 5° margin from each lens). Jack placed them in ASE_mainframe ("stereo_holder_1_big v4:1" / axonv3_down_stereo_v1_new; timeline is now 108): 2 Arducam cameras at X ±25, Z -174..-159, lens bottom Y -94.3; VL53L5CX ToF ("lidar") at X 0, Z -174..-168, Y -88.4; holder bottom Y -95.5 (= plate level). Quick check (my calc, lens points approximated) against gear round 2: cameras clear by 6-8° beyond 45+5°; the ToF (31.5° half, 63° diag) clears the rear bar by only 0.7° beyond its +5° margin -> round 3 must keep the rear bar/beam out (e.g. move the rear bar back or lower) and measure the real lens points.
19. **Jack, 2026-12-18 night:** charge at **10 A for now** (one board + + + − − −, XT60H, 16 AWG). Logo: **V2 bird, but sharp: do not change anything from the original artwork** (keep the DXF outline and its sharp tips/corners; no rounding, no reshaping). **OK to change the Mainframe and FRM-lower** (landing gear round 3: new M3 insert bosses, fix the bosses/air gap). **Charging pads integrate into the ESC cover** (no separate bolt-on charging unit); the charge wires come out from behind the ESC and run to the ESC cover.
18. **Charging circuit, 2026-12-18:** `charging_circuit.md` (electrical-engineer, GO WITH FIXES). Passive front unit (402 board, TVS, 10k ID, XT60H female); body-side board in the front ESC bay (TVS, LM74700 ideal diode + FET, MINI 32 V blade fuse 15 A / 20 A). 10 A: one board + + + − − −, keyed, dock guide pin + probe mandatory. 16 A: two boards, one pole each. Blockers: where the charge enters the BMS (P−/C−, never B−) and the dock's probe/pre-charge/trip/bar-lock before any powered docking. Questions for AMITA/battery team inside.
17. **Landing gear round 2 (A2), 2026-12-18:** folder `modelling approve\2026-12-18_landing-gear-round2\`. Plate bottom at h 13 (+10.3 vs today), front-only bolt-on charging unit, saddles with 2 × M3, 154 g. Both reviews GO WITH FIXES (`review_mechanical.md`, `review_dock_charging_manufacturing.md`). Blockers: soles not held by the caps, half the skid-beam bolts unfittable, front beam has closed voids, gear bolts don't really clamp FRM-lower (pad bosses too small). Main major: FRM-lower (1.0–1.2 PA11, held by 6 × ~M2, front pair clamps a 1.2 air gap) is the weak link -> carry gear loads into new M3 insert bosses in the Mainframe side walls. Charging: make the FCU passive (fuse + ideal diode body-side), keyed board, guide pin on the dock, 3+3 contacts OK at 10 A only, XT60 for 15 A. Waiting for Jack before round 3.
16. **Jack, 2026-12-18 late:** the measured dock (2motorsCenteringModule) is the OLD dock, reference only; Jack's team will update it with **+ and - both at the FRONT** (so the drone needs front-only contacts: 402 fixed half, both poles at the front). **FRM-lower is PA11.** Rods Ø16/14 (no measured OD yet). **Do not work on the motor seat** (old seat as is). The drone is **indoor** (not outdoors): relax rain/IP and corrosion demands.
15. **Real dock measured** (Fusion doc 2motorsCenteringModule; `dock_survey.md`): landing surface 864 square (1.5 mm 5083 skin on 6 mm 6061 plate on 4 load cells); **+ cross of 12 mm slots** (solid 48 × 48 centre, square edges); **two independent pusher pairs** (2 NEMA17, belts): X bars Nylon 6, 600 long, contact face **h 10–18**, close to ±34.4; Y bars 78 wide, face **h 2.8–10.8** with a charger pod up to **h 29.3** carrying a Kyocera **009155006401006 spring board on BOTH front and rear bars** (X -31.4..-7.7, h 12.7–23.9; the drone carries the 402 fixed half, at both ends in the reference battery). No lid. Drone fore-aft must run along dock Y. Our gear pads (side-by-side ±22 at the front, h 24–38 on A) miss the dock contacts: charging layout must change; gear can be lower (12–15 instead of 30).
14. **Arm layout with the old seat (Jack, 2026-12-18): option (a), hub 35° and rods Ø16/14 × 173 mm on all 4 arms** (one hub, one rod, one seat). Same motor positions as layout C. Prop-body 11.3 front / 27.9 rear, tip gap 30.6, footprint 729 × 645, thrust centre +12.4 mm ahead of the CG (rear motors 54 %). Calc: `calc\arm_geometry_calc.md`, section "Old motor seat".
13. **Motor seat = the OLD one** (folding version's motor mount, Jack 2026-12-18 late). Replaces the new 25 mm-offset CNC mount, so layout C (150 rods) no longer clears the body: rod lengths are being recalculated. Logo: change to the Avilon bird (V1/V2 to be shown in pictures). Jack's dock centering CAD is open in Fusion for measuring.
12. **Charging (Jack, 2026-12-18):** CHARGER_SPRING_F_V0.1 goes **on the drone** (its Kyocera 009155006402006 is the fixed-pad half, so the dock carries the spring half 009155006401008 or pogo pins). Charge current about **10 A max**; BMS charge port (main leads or separate) not known yet. The drone **always docks nose-first**, so front-only contacts are fine. Gear height: Jack will check against the real centering system (he has it in CAD) before deciding.
11. Side styling round 3 review: GO WITH FIXES (owl ear-tuft tips; pusher must touch the gear on a rub strip, not the hull; don't paint the owl in the rub zone).
9. **The hub grips the Ø16 rod directly**: one CNC part per arm that keeps the FixedArm hub look (two clevis plates with the outline pocket, the flange, the 4 tabs into the frame socket). No separate clamp.

## In progress

- **2026-12-23: Landing gear round 5 (round 4 updated) BUILT, then REJECTED by Jack before review:** Jack wants the gear mounted to the 4 old pad mounts at the FRM-lower corners, not through windows/clusters (screenshot 18:22). The review was stopped; rework follows. Record: `modelling approve\2026-12-23_landing-gear-round5\`.
- **2026-12-23: Landing gear round 5b (corner pad mounts) BUILT as concept bodies; reviewed: NO-GO for flight as built, GO WITH FIXES reachable; waiting for Jack:** the gear mounts only to the 4 existing FRM-lower corner pads (the screenshot 18:22 circles). Each pad gets a saddle on the rim (h 10.8), a key in the recess (clears the 0.3 crush ribs) and 1 x M2 thread-forming screw into Jack's pilot (FL/FR 5.2, RL 4.2, RR only 2.2 mm of thread). The 5 x 8 beams now sit on the pad lines (Z -52 / -150; the rear centre bar steps to Z -144..-139 for the ToF cone, 3.2 mm clear). The clusters/windows proposal is deleted and nothing of Jack's is cut. Gear about 143 g. FOV: down 1.64, ToF 2.57, front 0.4 m 83 mm. **Hand calcs: the pads are too weak as they are** (far M2 screw SF 0.49 at a 10 g front corner; the plate is 1.0 thick). Proposal A: D7 posts in the cups up to the Mainframe (built as blue bodies). Proposal B (needs Jack): through-bolt into blind inserts in the Mainframe. Component "Landing gear round 5:1", items 148-149. Record: `modelling approve\2026-12-23_landing-gear-round5\` (section "Round 5b").
  - Review (`review_mechanical_5b.md`): gear, FOV-down, ToF, dock and mass confirmed. Blockers: the pads hold only about 50-150 N each against 400-700 N for a 10 g corner. Proposal A posts don't reach the Mainframe (sloped ESC-bay floor, rear gap 6.7 mm), and B as written is too weak in the 1.45 floor. The key should bear on the cup floor. The RR boss must be fixed. The gear blocks the side-camera FOVs. Recommended: B2 = Mainframe columns at each pad with M3 heat-set inserts (pilots opened to 3.4, M3 from below); A2 if the Mainframe can't change (shaped posts with captive M2.5 nuts, landings 0.3 m/s or less). First bench test: a one-corner static load 25-150 N on the real drone. Open: the design load and the obsolete twin-pad cover.
  - Jack: no Mainframe changes, FRM-lower changes OK; round 5c (FRM-lower-only reinforcement) is paused. The 5b gear was exported for an FDM test on the original parts: `export\LG5b_fdm_test\` (8 STL files, opened in Bambu Studio).
  - New root component "Landing gear round 5:1" (timeline 145 → 148: the component, "LG5 gear bodies", "LG5 Mainframe + FRM-lower proposal (bodies only)"). Nothing of Jack's is joined, cut or hidden. Undo = delete the component.
  - Charging parts removed. Skids at X ±69 (were 58), with the sole's inner lower edge chamfered 4 × 2: clears the down-camera FOV by 1.6 mm. Tube 15 × 10 × 1.0.
  - New front yoke bar at Z −19.5, 0.5 behind the cover push face. Rear yoke rub face at Z −201, sloped clear of the 45 + 5° ToF cone (4.0 mm horizontal).
  - Plate h 13.5; pad contact h 31.0. Gear about 156 g (133 without screws); Mainframe clusters about +21 g.
  - Beam first yield on a corner drops to 350 N (wider skids). Open questions are in the record.
  - The hole Jack marked at 17:58 was the rear oval tube (see the entry above), not made by this round.

- **2026-12-23: Rear oval tube + hole removed from the Mainframe deck (Jack).**
  - Removed: an oval tube about 18 x 11 with a through hole at X 0, Z -187.6..-176.2, Y 3.6..16.4, under the rear of the canopy (made by another engineer).
  - New timeline item "Remove rear oval tube + hole (X0 Z-182)": Delete Face, 14 faces healed. Body1 is still 1 solid. Not saved.
  - A first attempt wrongly removed the FRONT ring (X 0, Z -20). That feature was deleted again, so the front ring is back as Jack had it.
  - Pictures: modelling approve\2026-12-23_esc-cover-cleanup\09*/10*.
- **2026-12-23: Jack's idea for the gear (round 5c candidate, not built yet): narrow, tucked-in skids.**
  - From Jack's front-view sketch: the skid moves inward, under the body.
    - The leg comes straight down from the beam, with a sloped inner edge.
    - It sits in the gap between the side lidar views (upper diagonals) and the down-camera view (below).
    - The outboard skid boxes go, so the side lidar views are clear.
  - Claude's view: good, and a cleaner look.
  - Checks when it's built:
    - tip-over angle with the narrower track (about ±69 to ±55 mm);
    - dock pushers still reach the new skid sides (move the bars or add a pad);
    - sole bottom kept at the same height, so the charging pad stays at h 31.
  - Waiting for Jack to say whether to build it as round 5c, together with the FRM-lower-only reinforcement.
- **2026-12-23: side lidar arm mask measured** (`modelling approve\2026-12-23_side-lidar-arm-mask\`). The arms block only the upper view: rods, mounts and motors at about ±36..59° horizontal, +12..+40° vertical (the front mount's down leg reaches +1°). The spinning prop discs cover +15..+40° vertical across nearly the whole width, apart from straight sideways. Solid parts 7.5 %, with the discs 26 %. The old arm set is used (rear arms not raised yet), so the rear numbers are indicative.
- **2026-12-23 (Jack): the side sensors are LIDARS, not cameras.** Same FOV as the front, and the FOV_side_* placement on the side-cover windows is correct (the two holes are the lidar's emitter and receiver). The side-camera direction / mispositioned-module question is closed. The side FOV must still stay clear of the gear (round 5c) and the arms.
- **2026-12-23: FOV copied to the down and side cameras** (new component "FOV copies (down + side)", 6 bodies, not saved):
  - Down: 2 copies placed exactly on the down Arducams.
  - Side: 4 copies placed on the side-cover lens windows (assumed position; the side camera model is out of place).
  - The arm rods block the side views. FRM-lower and the holder edge clip the start of the +X down view.
- **2026-12-23: Front camera FOV check out to 0.4 m** (Jack's FOV bodies in "AXON v3 - camera_module_NO100RES"):
  - Down is clear.
  - To the side, the front props are in the view: a thin band 20–35 mm above the lens axis, from about 15° to 64° to each side.
  - FRM-front is 2.97 mm outside the drawn FOV.
  - A new landing gear must stay behind Z 7 or below the 40° down edge.
  - Details: modelling approve\2026-12-23_front-camera-fov-check\.
- **2026-12-23: Visor cover cleanup, as Jack marked (not saved).** In the Visor component:
  - The centre V notch is filled.
  - The right PCB key is removed.
  - The top corner tabs are removed on both sides.
  - The 1.57 mm step at the rear bottom corners is removed and rounded R5.
  - Second pass: the flank slot stub just above the pad bezel is filled on both sides, using plug boxes and a join ("Flank slot stub plugs").
  - See modelling approve\2026-12-23_esc-cover-cleanup\.
- **2026-12-23 UPDATE: Jack rejected round 7 "Arrow" ("back to my design").** The Arrow component and its base feature were deleted, and "ESC cover Visor (round 6):1" is visible again. The timeline is back to 128 items, the same as cloud version 21. The record and scripts stay in modelling approve\2026-12-23_esc-cover-round7\ for reference. The notes below are history.
- **2026-12-23: ESC cover round 7 "Arrow" (new look) BUILT, not saved; waiting for review, then Jack.**
  - Jack asked to keep the push face proud and the cover concept-grade, but with a new look.
  - New component "ESC cover Arrow (round 7):1" with base feature "ESC cover Arrow bodies" (timeline 128 → 130). "ESC cover Visor (round 6):1" is only hidden; "Charging pad:1" is unchanged.
  - The look:
    - The hex grid is gone. The front panel folds at h 64: the chin tucks back 6.4°, so the contact bar stands 3.3 proud.
    - Slanted creases where the chin meets the 42° flanks.
    - A chevron louvre grille: 16 slots at 45°, 2.8 wide, 4 per facet per side.
    - A centre keel with 3 hex dots.
    - Jack's lowest flank slot is filled.
  - All interfaces are as in round 6.
  - Numbers:
    - Cover 19.84 g (21.44 g with hardware), push face 380.1 mm² at Z -19.00 (now truly the frontmost surface).
    - Vents 779 mm² (today 755, round 6 817).
    - Overlaps only on the PCB keys; slide-off 0.5–40 clear.
  - Record and undo steps: `modelling approve\2026-12-23_esc-cover-round7\`. Next after the cover: landing gear.

- **2026-12-18 status of the approval folders** (`modelling approve\`):
  - `2026-12-18_side-styling-mix-owl\`: A+B+C mix with a placeholder owl; review GO WITH FIXES. The real logo is Jack's Avilon bird: print-ready versions V1 (faithful) and V2 (simplified) at 34 mm wide in `logo\` (bird_sls_compare.png), waiting for Jack's pick.
  - `2026-12-18_landing-gear-charging\`: options A sled / B ring / C feet + front charge pads. Both reviews: build **A with fixes** (2 bolts per saddle with sleeves and a backing strip, front face top h 32 and pads h 16–30, open-back charge bar, bigger grommets, lighter skids to about 140 g, UHMW soles 4–5 mm with nose caps); C NO-GO. Round 2 waits for Jack's dock check (closed box of the pushers, bar height) and FRM-lower material.
  - `2026-12-18_fixed-arm\`: layout C calc + mass/CG estimate (about 2.28 kg, thrust-to-weight about 1.67 with V2806 + 12x5: underpowered) + hub options 1 (split clamp, 45.9 g) and 2 (Jack-length plates + boss, glue + 1 pinch, 37.7 g, engineer's pick) + motor mount 17.2 g. Reviews done: both say **option 2 GO WITH FIXES, option 1 NO-GO** (its clamp cannot close on the rod). Round-2 fixes (waiting for Fusion to be free): bores from measured tubes (glue gap 0.10–0.15/side), mount bridge end at +12.0 (motor screw head clash), rib under the motor seat, 2×2 key tooth for motor roll, 2.0 slits by end mill, lighten 8–10 g/arm (deeper pocket, grip 24, boss 20 AF, mount grip 18), spot-face under the pinch screw, chamfer wire passages, MR30 plug in the hub chamber, LED in the hub's outer pocket, recapture picture 14. Assembly: socket M2.5 at 0.15–0.2 N·m with washer + Loctite 243; roll-wrapped ±45° rod ground to 16.00; mask anodise on bores and threads; A2 screws; 5-axis shop. Risks to test: PA11 socket is the weak link in a crash; arm bending mode may sit at prop 1P/2P (tap test).

- **2026-12-18 (newest): side styling round 3, the mix A + B + C with an owl placeholder logo (+X only), waiting for Jack's OK.**
  - Folder `modelling approve\2026-12-18_side-styling-mix-owl\` holds pictures 01-06, a README with the impact numbers and the pusher snag check, and the build script.
  - The owl is a swappable placeholder (`raised_logo()`), waiting for Jack's file.
  - The additions weigh 1.24 g; the widest point stays at X 53.5.
  - Nothing is in the Fusion model: the concept bodies were removed (timeline 107/107, not saved).

- **2026-12-17 (newest): +X side styling concepts, waiting for Jack's pick.** Folder `modelling approve\2026-12-17_side-styling\` (pictures 01–14, README with impact numbers and reviewer verdicts, build script). Options: A faceted rear column + "ASE" badge (0.49 g), B collar + ribs round the R3 boss (0.10 g, on hold until the charging-lead exit is decided), C pink raised panel on the wire channel + hex pad, built into the frame and masked-painted (0.56 g). 2 review rounds done (mechanical + SLS manufacturing). Nothing is in the Fusion model: the concept bodies were removed (timeline 107/107, not saved). Supporting files: left_side_map.md, side_styling_research.md, dock_charging_landing_research.md.

- **2026-12-17 (latest): Jack is now modelling by themselves; Claude helps with small edits only.**
  - The open ASE_mainframe is on a short timeline (25 items when checked). The clamshell pads, wire route and other "GIMBAL ..." frame features described below are **not in the open model**.
  - Deleted the 3 vertical ribs on the **+X (left) rear side wall** (Z -146, -160, -174) at Jack's request. The box edge below them was rebuilt as R2.0 (it was about R2.6). Features: "Delete rib B" to the end of the timeline. **Not saved by Claude.**
  - The same 3 ribs are still on the -X (right) side.

- **2026-12-17 (newest): raised rear-left socket and screw pads.**
  - Jack raised the +X (left) rear arm socket to the front arm's height, with a wire channel down the column behind it.
  - Claude copied Jack's 2 front-top screw pads to the other 6 left-side holes (2 front bottom, 2 rear top, 2 rear bottom): 1 mm high, 45 deg sides, hole D2.6. Features: "Screw pads x6 (tool)" and "Screw pads x6 (join)" at the end of the timeline. **Not saved by Claude.**
  - Checked: frame is one solid, all 6 holes open, nearest part is the canopy at about 1.7 mm (box gap; RB3 board not included).
  - The -X (right) side still has the old low rear socket and no pads. Finish the left, then mirror.
  - Socket review, still open when checked (before Jack's later edits): wire channel only 13 x 4.3 mm, column wall about 1.6 mm, gussets under the socket, wire path on to the front ESC, prop tip gap with the new arm.
  - Screenshots: screw_pads_*.png.

- **2026-12-17: styling ideas for the plain rear column and lower box (+X side), waiting for Jack to pick.**
  - Options: 1 Y-shaped column flares, 2 raised angled frame, 3 raised logo ("ASE" is a placeholder), 4 four slanted bars, 5 dark cover on the wire channel. Claude recommends 2 + 3.
  - Pictures only (temporary graphics): nothing was added to the Fusion model. See rear_column_style_*.png.
  - Measured: column front wall and lower box outer wall are both about 1.6 mm, so add raised detail instead of engraving. Jack's own side gussets already support the outer part of the socket.

- **2026-12-17: Jack's own FixedArm doc.** Jack split the arm into a new Fusion doc **"FixedArm"**: the old "Arm clamp 1" (yellow, rod socket) plus "Component2" (blue, a hub modified by Jack). His goal is a rigid arm that keeps the old hub/clamp design and its conditions, instead of our clamshell. Review done (read-only). Verdict: **NO-GO as modelled, GO WITH FIXES after:**
  - The clamp is 7.27 mm too low and overlaps the hub by 1268 mm³; there is no joint between them.
  - The knuckle was grown to 19.0 mm and no longer fits the 16.7 mm clevis.
  - Yaw needs 2 bolts (pivot plus a second at about 10.6 mm), otherwise it is a friction hinge.
  - Frame tabs measure 20 × 22 with Ø2.1 holes. Use M3 with inserts, and bring back the 12-15 frame tab sockets.
  - Clamp walls are thin for CNC: tube 1.2 mm, ears 1.5 mm.
  - The rod-stop position changes the prop layout, so re-check the tip gap.
  Screenshots: fixedarm_review_*.png.

- **2026-12-17 Wire route v2 (concept, waiting for Jack):** there is no clean route over or under the RB3 board.
  - The only route that meets every rule is a **closed PA11 side duct OUTSIDE the upper side wall**: rear pad → forward at X±45 on the rod axis under the canopy side pod → drop to Y -32 → through the bay side wall at Z -61.5 → beside the 4-in-1 ESC.
  - Adds about +10 g of PA11. Bodies: CONCEPT_*_v2 / side_duct / pad_passage / bay_wall_hole.
  - Screenshots: wire_route_v2_*.png, pcb_overview.png.
  - The 4-in-1 ESC is the Hobbywing 60A in "ESC+PDB+pillar_flat", standing vertical at Z -62.5..-57.7.
  - PCB clashes found (nothing moved):
    - RB3 sits 0.4 mm into its standoffs
    - the -X microSD cuts the side wall (8.3 mm³)
    - the JST-GH hits the frame (4.8 mm³)
    - the compass caps touch the canopy top
  - **The timeline marker is at item 24** (Jack's RB3 insert position). Move it to the end before adding anything.
- **2026-12-17 (later): PCBs inserted by Jack.** "Axon v3 PCBs" (4 boards) and "RB3_MINIMUM_V0.2.4_Fix_Impedance_control (1)" (sits on the deck, Y 4–18, where the old trough ran). Doc unsaved. The engineer is re-routing the rear wires around the PCBs as concept bodies and checking the PCBs against all parts.
- **2026-12-17: Jack did NOT approve the rear route yet.** He forgot the PCBs and is inserting them first. Redo or re-check the wire route against the PCBs once they are in. Don't touch Fusion until Jack says the PCBs are inserted.
- **Rear motor wire route (BL, Br): concept built, on hold.** Not saved; the concept bodies are in the open doc.
  - Path: rear pad hole → S-bend up inside the side rim → Ø10 tunnel out onto the deck → open trough with clip lips forward along X±18 (jog to X±15.5) → drops through the central slot (X±9.5) into the front ESC bay.
  - Ø9 bundle, smallest bend R7.5. The canopy clears it by 2.2–2.5 mm and the battery case by 2.2 mm.
  - Concept bodies: CONCEPT_rear_wire_route (red), CONCEPT_frame_cut_* (yellow), CONCEPT_frame_add_* (green), all in base feature "CONCEPT rear wire route". Concept first, HUBLITE-style: the clean parametric timeline is built only after Jack's OK.
  - Frame change: 3 small rib notches per side (rib X±26, cross ribs Z-147 / Z-141).
  - To fix at the detail stage: the sleeve is 0.97 mm from the canopy tongue (rule 1.0); drop the tunnel 0.5 mm or make the sleeve Ø11.
  - Screenshots: wire_route_rear_iso.png, wire_route_rear_side.png, wire_route_canopy_on.png.
- Front wire exit edge round: R0.5 is built (R1 fails).
- Machining notes are at rev 7: jig, torque 0.15–0.2 N·m, PA11 coupon pull-test. M3x8 inserts would need 10.5-deep holes and M3x14 screws.

## Open items

- The canopy overlaps the frame by 348 mm³, FRM-front by about 195 mm³ and FRM-back by 16 mm³. Decision still open: trim the frame rails, or repair the canopy's source file.
- Total mass and CG are not real yet: many parts still have the default Steel material.
- The rear side camera cover stands about 8 mm proud of the flush rear wall.
- The latest arm and pad design has not had an independent review yet.

## Decision log

| Date | Decision (Jack) |
|---|---|
| 2026-12-15 | Real Arm hub/clamp parts replace the fold concept; rear arms level with the front |
| 2026-12-15 | No folding (landing dock): rigid CNC arm mounts |
| 2026-12-15 | Lengthen arms, front less than rear; move frame holes; frame is PA11; camera FOV is diagonal and a little prop in view is OK; wires fit through Ø9 |
| 2026-12-16 | Remove the lower step; trim the battery deck; smooth the rear side wall |
| 2026-12-16 | Clamp must look symmetric on all 4 arms; a 2-piece assembly is OK, so one clamshell part ×8 |
| 2026-12-16 | Remove the frame tabs; pre-assemble the arm before fitting it to the frame; shorter clamp |
| 2026-12-17 | Keep rods at 185/186; trim the rear lip; roll set by jig; lighten pads without losing strength |
| 2026-12-17 | One 4-in-1 ESC at the front; rear wires hidden under the canopy; concept bodies first, real timeline later |
