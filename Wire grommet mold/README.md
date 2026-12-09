# Wire grommet v3: silicone casting mold (FDM)

**Current: v3** (`build_mold_v3.py`, files `v3_*`). Obsolete, keep only for history:
- v1: `Mold_half_mY.stl`, `Mold_half_pY.stl`, `Mold_base_plate.stl`, `Wire_bridge.stl`, `Silicone_grommet.stl`, `wire_grommet_mold.f3d`
- v2: `build_mold_v2.py`, `v2_*.stl`, `wire_grommet_mold_v2.f3d`

## File naming
`v3_LO075_*`, `v3_LO100_*`, `v3_LO125_*` are the three **snap-lip variants** (LIP_OVER = 0.75 / 1.00 / 1.25 mm, the lip's overhang past the neck). Everything else about them is the same. `LO100` is the default (the `.f3d` of every variant is exported too). Files without `LOxxx` are shared by all variants.

| File | Qty | Print (PLA, 0.1 mm layers, 4 walls, 40 % infill) |
|---|---|---|
| `v3_LOxxx_mold_half_pY.stl` | 1 per variant | parting face **up** (cones on top) |
| `v3_LOxxx_mold_half_mY.stl` | 1 per variant | parting face **up** (raised land on top) |
| `v3_LOxxx_grommet_ref.stl` | – | reference only (cast part, nominal) |
| `v3_shutoff_coupon_print2.stl` | 2 | groove face up |
| `v3_key_coupon_boss.stl` + `v3_key_coupon_sockets.stl` | 1 + 1 | cone up / sockets up |
| `v3_casting_stand.stl` | 1 | in the slicer use *Place on face* on the big sloped face |

Ironing ON for **all top surfaces** (the parting face, the land top and the cavity floors are all top surfaces). Turn on the slicer's elephant's-foot compensation as well.

## Part (placeholders: wire Ø2.0 ×5 all the same (confirmed for the prototype), wall 2.5, hole 16.5 × 4.5)
- 5 wires in **one row**, 3.0 mm pitch, rubber ≥1.5 mm outside the wires, 1.0 mm between them.
- Neck 17.0 × 5.0 obround, **2.3 mm long** = wall − 0.2 (`NECK_PRELOAD`), so flange and lip pinch the wall axially.
- Body hole 16.5 × 4.5 obround (0.5 smaller than the neck → radial squeeze).
- Arm side: flat flange 22 × 10 × 1.2. Body side: snap lip (LO075: 18.5 × 6.5, LO100: 19.0 × 7.0, LO125: 19.5 × 7.5), 0.7 thick, 2 mm lead-in taper, 2 mm tail.
- **Connector check (Jack Q2).** The body-side connectors pass through the body hole **before** the grommet seats, so each connector must fit through a 16.5 × 4.5 obround alongside the wires already pulled through. In practice that's about **4.3 mm × 8 mm** for the last connector (the other 4 wires take about 8 mm of the length). Nothing was redesigned for an unknown connector. If a connector is bigger, grow the neck (`EDGE`, `PITCH`) and the hole together and re-run. The build report prints this line every run.
- Later item (Jack Q3): the arm hinge is on the flange side. Keep the wire bend ≥5 mm from the flange face if the hinge can move.

## Mold: what changed in v3 and why
**Print tolerance by axis.** The halves print parting face up. X and Z lie in the print plane, where holes come out small, so they get `PRINT_TOL` (0.25 on the diameter). Y is the layer stack: depths come out true, so Y gets no tolerance.
- Cavity grown 0.125 per side in X and on the outer Z faces only. The flange seal face and the lip grip face stay at nominal.
- **Wire grooves are elliptical:** 2.15 wide (X, prints to about 1.9) × 1.90 deep (Y, true; 0.95 per half). The wire is pinched to about 1.9 both ways. The CAD wire overlaps the mold by 0.05 per side in Y. In X it has a 0.075 CAD gap per side, which closes after printing.
- The slicer rounds the 0.95 groove depth to whole layers (0.9 or 1.0 at 0.1 mm layers). Check the preview. If it rounds to 1.0, use 0.05 mm layers for the top 1.5 mm (height-range modifier).
- The lands between grooves are 0.85 mm, which is 2 perimeters with a 0.4 mm nozzle. Check in the slicer preview that they print solid, not as a gap-fill squiggle.

**Parting-line sealing (Jack's main concern).**
- **Raised sealing land (-Y half).** Everything outside the land is cut down 0.4 mm (`RELIEF`).
  - Land width (measured): 2.5 mm around the cavity and the wire grooves; 1.5 mm around the runner, gates and needle bore.
  - Around each vent the land is 1.5 mm wide, but only to about 4 mm past the cavity land (x ≈ 17.6). Beyond that the vent runs through the relief to the top face. Vent silicone only needs to reach the top so you can see it, and stopping the vent lands there balances the land under the bolts.
  - Land contact area is 361 mm², against about 977 mm² for a flat face, so the same bolt torque gives about 2.7× the sealing pressure.
- **Where edge defects matter.** Ridges, elephant's foot and warp over most of the outer edges fall over the 0.4 mm relief gap and can't hold the faces apart. The land still reaches the outer faces in 2 places, and there a raised edge does matter:
  - the wire exits, about 19 mm wide on each ±Z face;
  - the needle exit, about 6 mm on the -Z face.
  - Deburr those edges, and check them with the marker-transfer test (Steps, step 1).
- **Overflow moat.** A 1.0 wide × 0.6 deep groove in the relief floor, 0.5 mm outside the land. Seep that crosses the land stops at the 0.4 mm step (capillary break) and drains into the moat, then out through the faces. It doesn't spread as a film that glues the halves.
- **Lapping.** The -Y half has only sockets, so lap its land on 400-grit wet paper on glass (figure-8 strokes, ≤0.05 mm, until the land is evenly matte). The +Y half carries the cones and can't be lapped flat. That's acceptable: it only has to be flat where the land touches it, which is the middle of an ironed top surface.
- **Bolts:** 4 × M3 at symmetric corners (±21, -6.3 / 13.5), all ≥1.15 mm outside the moat. The bolt centroid (0, 3.6) sits on the land centroid (-0.45, 2.95). A rigid-plate estimate with equal bolt tension gives land pressure of **0.83–1.17 × mean** everywhere on the land; at the cavity rims it is 0.97–1.06. v3 first issue had 5 bolts, giving -0.31…2.19, where the vent side lifted off. **Tighten in a cross pattern, +X (vent-side) bolts first.**
- **Elephant's foot:** 0.3 mm chamfers on every counterbore and nut-trap opening, since those sit on the bed face.
- A printed or cut gasket was considered and rejected. Any gasket thickness changes the wire pinch and the part thickness on the parting plane, and it would need its own groove.

**Registration.** 3 cone keys (Ø4 base, Ø1.6 tip, 3 high) are placed asymmetrically, so the halves close only one way. The sockets are a **constant 0.15 mm radial offset** of the cone along its whole length (`KEY_CLR`), with a 0.3 tip gap so the cones never bottom out. A cone that binds holds the faces apart, so the default errs loose.
- **Key coupon:** the socket strip has 0.00 / 0.05 / 0.10 / **0.15** / 0.20 clearance, starting at the notched end. Press the boss into each socket. Pick the tightest one that seats fully flush with no rock, set `KEY_CLR` to it and re-run.
- **v4 option (not built):** Ø3 × 12 steel dowel pins (ISO 8734) instead of the cones, pressed in after lapping both halves flat. Both halves could then be lapped and the registration would be steel-accurate.

**Fill and vents (casting orientation +X up, tilted 10° with the lip end up, on the stand).**
- **Inlet (changed 2026-12-03, direct edit in `grommet_mold.f3d`; `build_mold_v3.py` still has the old needle bore):** a **syringe socket** at the -Z face:
  - a 45° funnel chamfer, Ø7 → Ø4.6;
  - a tapered seat, Ø4.6 → Ø4.1 over 6 mm;
  - a step down into the Ø3 runner.
  - Press a normal Luer-slip syringe tip in firmly. **No needle needed.** If it weeps, wrap a bit of tape or putty around the tip.
  - The sealing land beside the inlet is widened to 2.75 mm.
  - **Gates enlarged (2026-12-03):** flange gate 3.0 wide × 0.95 tall (z 0.10–1.05, 0.15 off the flange seal face); lip-ear gate 3.0 wide × 1.0 tall (z 3.8–4.8, 0.3 above the grip face). The runner was extended to z 4.8, and the land above it widened to 2.15 mm. The gate stubs are bigger now, so trim them flush with a blade.
  - The needle bore leads to a Ø3 runner under the part, then 2 gate tabs:
  - one into the flange rim (inside the flange thickness, off the seal face);
  - one into the lower lip ear (0.3 above the grip face), so that pocket fills from its own bottom instead of from above.
  - The check reports both gates within 0.05 mm of the cavity's low points.
- **Vents:** 3 × Ø1.0 half-channels up to the top face.
  - flange rim, z 0.05–1.05, inside the 1.2 flange, 0.15 off the seal face;
  - lip-ear corner, z 3.7–4.7, lower edge 0.2 off the lip grip face;
  - tail end.
  - **No neck vent.** The 10° tilt makes the neck ceiling drain into the lip ear.
  - The vents are ≥2.6 mm apart along the part. The check finds the cavity high points in the tilted orientation and confirms each one is vented; air left at the flange corner is ≤0.03 mm.
- **Pry slots:** 2 on the -X (bottom) face, away from the vent outlets.

## Hardware and materials
- 4 × M3×20 socket-head screws + 4 × M3 nuts in the hex traps. The screw tip sticks out about 1 mm on the -Y face; the stand rails clear it.
- Mold: **PLA** (PETG also fine). Release: **Ease Release 200** (or Mann 200), 2 light coats. **Keep it off the wires**: mask the wire section, or spray the halves before laying the wires.
- Silicone: **Mold Star 30** or a similar low-viscosity platinum 30A. This is a rule of thumb; check the TDS for viscosity under about 15,000 cP, a pot life of 30 min or more and good tear strength.
- **Silicone-jacket wire (Jack Q4).**
  - Fresh silicone usually bonds to cured silicone, which is the bond we want.
  - Some jackets inhibit platinum cure. **Cure-patch test first:** put a blob on a jacket offcut and on a printed PLA scrap with release. Pass means it's fully cured and not sticky at the contact after the TDS cure time.
  - **Bond peel test:** cast a blob on a cleaned (IPA) jacket offcut and peel it after a full cure. Cohesive tearing in the rubber is good. Clean peel-off means you need a silicone primer.
- 10 ml Luer-lock syringe. **Fill it from the back:** take the plunger out, pour the degassed silicone in, refit the plunger, then expel the air with the tip up.

## Steps
1. **Dry-close / marker-transfer test.** Colour the -Y land with a dry-erase or Sharpie marker. Close the halves without wires and tighten the bolts. Open the mold and look at the +Y face: the transfer must be continuous all round the cavity and along the groove and needle corridors, out to the faces. A gap in the transfer shows where to lap or deburr. Repeat after lapping.
2. Print both coupons.
   - **Shut-off coupon (×2).** Groove widths are 1.95 / 2.05 / **2.15** / 2.25 / 2.35 starting at the notched end; the depth is the same in all of them. Flip one coupon end over end onto the other, so the notches stay on the same side, and clamp it on a real wire. **Light test:** hold it up to a bright light and look along each groove; pick the widest one that shows no light around the wire. Also check the wire is held, not crushed. If the pick isn't the middle groove, change `PRINT_TOL` (width) and re-run.
   - **Key coupon:** see Registration above.
3. Lap the -Y land (see Lapping above). Deburr the cavity edges lightly, then blow the halves clean.
4. Optional wicking stop (the water path inside the wire): strip a **3 mm jacket window centred about z 2.3** from the flange's outer face, and **tin it with solder**, so the strands are sealed and the silicone covers the window. The window must stay **≥1 mm inside the rubber at both ends**; the rubber is at full section from z 0 to 4.2. Bare strands that aren't tinned won't fill with silicone.
5. Spray release on both halves. Clean the wire jackets with IPA (prime them if the peel test said so).
6. Lay the 5 wires in the -Y half's grooves. **Tape them taut across both ends of the -Y half** before you close it, so they stay straight and centred. Lay the needle (PTFE-taped) in its bore with the hub against the -Z face.
7. Close the half (keys), fit the 4 screws, and tighten in a cross pattern, **+X (vent-side) bolts first**, evenly and snug (PLA creeps, so don't crank them).
8. Stand the mold on the stand: -X face down, lip end (+Z) up, needle at the lower end. Fit the filled syringe to the needle.
9. Inject **slowly**. Silicone appears at the flange vent first, then the lip vent, then the tail vent. Stop when all 3 show bubble-free silicone. The vents cross the relief and the moat on the way up, so a little silicone may fill the moat first; that's harmless. Leave the syringe on during the cure.
10. Cure per the TDS at room temperature (PLA softens around 55 °C). Unscrew, pry at the slots, and lift the part out with the wires.
11. Trim the runner and gate strands at the flange rim and the lower lip-ear rim, and the 3 vent strands. All of them are on rims, not on seal faces. Trim the parting-line flash.
12. **Install test (M2).** Cast one part from each LO variant. Push each one through a 2.5 mm test plate with a 16.5 × 4.5 hole (print it, or use the real body). Pick the largest lip that goes in by hand without tearing and holds the part when you tug the wires. If none of them is good enough, the next step is a thin swept-back flap lip with a relief groove, or a screwed retainer plate.

## Accepted risks (prototype)
- **The parting line runs along the neck seal** at the two obround apexes (x = ±8.6, the whole 2.3 mm neck length). That's on the seal, which the mold-design rules say to avoid. It's unavoidable with the wires on the parting plane. It's mitigated by:
  - 0.15 key clearance (constant), plus the key coupon;
  - the lapped land;
  - trimming the flash flush with a fresh blade.
  - **On install**, wipe a thin film of neutral-cure RTV (not acetoxy, which corrodes copper) on the neck before pushing the grommet in.
- The parting line also crosses the flange seal face at 90° at both obround ends. Trim flush.
- Water can still travel along the strands inside each wire unless the window is tinned (step 3). Also seal the wire ends at the motor and ESC.
- The +Y half can't be lapped (cones). We rely on ironing plus the land.
- About 0.03 mm of air is left at the flange-rim corner by geometry (the vent is kept 0.15 off the seal face). It's not visible.
- FDM layer texture copies onto the part. Silicone at 30A seals over it.
