# Wire grommet v3 + 2-part FDM casting mold. Run inside Fusion (ClaudeBridge exec):
#   ns={}; exec(open(r'...build_mold_v3.py',encoding='utf-8').read(), ns); result = ns['main'](app)
#   main(app, P) builds ONE variant in a NEW document. Variant = PRM['LIP_OVER'] (override with dict(PRM, LIP_OVER=0.75)).
#   main(app, dict(PRM, EXPORT_COMMON=True)) also exports the coupons and the casting stand.
# Units in the parameter table: mm. Fusion API is cm (mm() converts).
#
# Coordinates: wires run along Z (part axis). Wire row along X. Parting plane y=0.
#   Each half is printed PARTING FACE UP, so X and Z are in the print plane (holes/pockets print small)
#   and Y is the layer-stack direction (depths are true). PRINT_TOL is therefore added only in X/Z.
#   Casting orientation: +X up, tilted CAST_TILT about Y so the lip end (+Z) is higher (printed stand).
import math, os
import adsk.core, adsk.fusion

PRM = dict(
    PRINT_TOL=0.25,                      # FDM in-plane (X/Z) undersize of holes/pockets/grooves, on the diameter
    # --- part (placeholders: wire, wall, hole) ---
    WIRE_D=2.0, N_WIRE=5, PITCH=3.0,     # wires in one straight row along X (Jack Q1: all 5 the same)
    PINCH=0.95,                          # groove depth (Y, exact) = PINCH*r per half; width (X) = 2*PINCH*r + PRINT_TOL
    EDGE=1.5,                            # rubber from wire to outer surface
    WALL=2.5, NECK_PRELOAD=0.2,          # body wall; neck length = WALL - NECK_PRELOAD (axial preload)
    FL_T=1.2, FL_OVER=2.5,               # flat arm-side flange thickness / overhang past neck
    LIP_OVER=1.0,                        # VARIANT: snap-lip overhang past the neck (test 0.75 / 1.0 / 1.25)
    LIP_T=0.7, LIP_TAPER=2.0, TAIL=2.0,
    HOLE_UNDER=0.5,                      # body hole smaller than neck (width & length) -> radial squeeze
    # --- casting ---
    CAST_TILT=10.0,                      # deg, lip end up (neck ceiling drains into the lip ear)
    VENT_D=1.0, VENT_SEAL_CLR=0.15, VENT_GRIP_CLR=0.2,   # vents keep this far off the flange seal / lip grip faces
    RUN_D=3.0, RUN_WALL=1.0,             # runner under the part, RUN_WALL of mold to the flange rim
    GATE_Y=0.75,                         # gate tabs: half-thickness in Y
    NEEDLE_OD=2.11, NEEDLE_L=8.0,        # 14G blunt needle, 1/4" tip (ends inside the 8 mm bore). Steel: clearance bore, NO pinch
    NEEDLE_CLR_X=0.05, NEEDLE_CLR_Y=0.01,  # bore width = OD + PRINT_TOL + CLR_X; depth per half = OD/2 + CLR_Y
    # --- mold block ---
    MX=15.0, MZ=10.8, HALF_T=11.0,
    LAND_W=2.5, LAND_W_VENT=1.5,         # sealing land around cavity+grooves / around vents, runner, needle
    VENT_LAND_RUN=4.0, LAND_W_VENT_OUT=0.0,  # vent land 1.5 wide to VENT_LAND_RUN past the cavity land; beyond it the vent
                                         # runs through the relief to the face (0 = no land there; >0 = land of that width)
    RELIEF=0.4,                          # -Y half: everything outside the land is cut down this much
    TRAP_GAP=0.5, TRAP_W=1.0, TRAP_D=0.6,  # overflow moat in the relief floor, TRAP_GAP outside the land
    KEY_R=2.0, KEY_TOP_R=0.8, KEY_H=3.0, KEY_CLR=0.15, KEY_TIP_GAP=0.3,   # constant-offset cone sockets
    BOLT_D=3.2, CB_D=6.0, CB_L=3.0, NUT_AF=5.5, NUT_L=2.6, BED_CHAMF=0.3,  # M3; PRINT_TOL added; elephant-foot chamfers
    PRY_W=4.0, PRY_D=1.5,
    STAND_H=20.0, STAND_STOP=3.0, RAIL_GAP=1.5, RAIL_W=3.0, RAIL_H=3.0,
    CHECK=True, EXPORT=True, EXPORT_COMMON=False, PREFIX='v3',
    OUT_DIR=r'C:\workspace\jk\Wire grommet mold',
)

# fixed feature layout in the parting plane (x, z) - checked by measurement in check()
BOLTS = [(21.0, -6.3), (21.0, 13.5), (-21.0, -6.3), (-21.0, 13.5)]   # 4 symmetric corners, centred on the land (pressure balance)
KEYS = [(-22.0, 1.0), (14.5, -7.5), (14.5, 15.6)]          # asymmetric: closes one way only
PRYS = [(-4.0), (11.0)]                                      # z centres of the pry slots on the -X face


def main(app, P=PRM):
    doc = app.documents.add(adsk.core.DocumentTypes.FusionDesignDocumentType)
    design = adsk.fusion.Design.cast(app.activeProduct)
    design.fusionUnitsManager.distanceDisplayUnits = adsk.fusion.DistanceUnits.MillimeterDistanceUnits
    root = design.rootComponent
    F = root.features
    mm = lambda v: v / 10.0
    V = adsk.core.ValueInput.createByReal
    P3 = lambda x, y: adsk.core.Point3D.create(x, y, 0)
    NEW = adsk.fusion.FeatureOperations.NewBodyFeatureOperation
    CUT = adsk.fusion.FeatureOperations.CutFeatureOperation
    JOIN = adsk.fusion.FeatureOperations.JoinFeatureOperation
    lo_tag = f"LO{int(round(P['LIP_OVER'] * 100)):03d}"
    doc.name = f"{P['PREFIX']}_{lo_tag} wire grommet mold"

    t = root.sketches.add(root.xZConstructionPlane)
    s = t.sketchToModelSpace(adsk.core.Point3D.create(0, 1, 0)).z   # sketch y -> world z*s
    t.deleteMe()
    nY = root.xZConstructionPlane.geometry.normal.y

    def xy_plane(z):
        if abs(z) < 1e-9: return root.xYConstructionPlane
        ci = root.constructionPlanes.createInput(); ci.setByOffset(root.xYConstructionPlane, V(mm(z)))
        p = root.constructionPlanes.add(ci); p.isLightBulbOn = False; return p

    def xz_plane(y):
        if abs(y) < 1e-9: return root.xZConstructionPlane
        ci = root.constructionPlanes.createInput(); ci.setByOffset(root.xZConstructionPlane, V(mm(y * nY)))
        p = root.constructionPlanes.add(ci); p.isLightBulbOn = False; return p

    def coll(items):
        c_ = adsk.core.ObjectCollection.create()
        for i in items: c_.add(i)
        return c_

    def named(f, name):
        b = f.bodies.item(0); b.name = name; return b

    def extrude(profs, dist, op, parts=None, sym=False):
        ei = F.extrudeFeatures.createInput(coll(profs if isinstance(profs, list) else [profs]), op)
        if sym: ei.setSymmetricExtent(V(mm(dist)), False)
        else: ei.setDistanceExtent(False, V(mm(dist)))
        if parts: ei.participantBodies = parts
        return F.extrudeFeatures.add(ei)

    def box(x0, x1, y0, y1, z0, z1, name):
        sk = root.sketches.add(xy_plane(z0)); sk.name = name
        sk.sketchCurves.sketchLines.addTwoPointRectangle(P3(mm(x0), mm(y0)), P3(mm(x1), mm(y1)))
        return named(extrude(sk.profiles.item(0), z1 - z0, NEW), name)

    def stadium(z, c_, R, name):
        sk = root.sketches.add(xy_plane(z)); sk.name = name
        L = sk.sketchCurves.sketchLines; A = sk.sketchCurves.sketchArcs
        L.addByTwoPoints(P3(mm(-c_), mm(R)), P3(mm(c_), mm(R)))
        L.addByTwoPoints(P3(mm(c_), mm(-R)), P3(mm(-c_), mm(-R)))
        A.addByCenterStartSweep(P3(mm(c_), 0), P3(mm(c_), mm(-R)), math.pi)
        A.addByCenterStartSweep(P3(mm(-c_), 0), P3(mm(-c_), mm(R)), math.pi)
        return sk.profiles.item(0)

    def revolve_xz(pts, name):
        """closed polygon [(x,z)...] in the XZ plane, revolved 360 about its first edge -> new body"""
        sk = root.sketches.add(root.xZConstructionPlane); sk.name = name
        q = [P3(mm(x), mm(z) * s) for x, z in pts]
        lines = [sk.sketchCurves.sketchLines.addByTwoPoints(q[i], q[(i + 1) % len(q)]) for i in range(len(q))]
        ri = F.revolveFeatures.createInput(sk.profiles.item(0), lines[0], NEW)
        ri.setAngleExtent(False, V(2 * math.pi))
        return named(F.revolveFeatures.add(ri), name)

    def poly_xz(pts, half_y, name):
        sk = root.sketches.add(root.xZConstructionPlane); sk.name = name
        q = [P3(mm(x), mm(z) * s) for x, z in pts]
        for i in range(len(q)): sk.sketchCurves.sketchLines.addByTwoPoints(q[i], q[(i + 1) % len(q)])
        return named(extrude(sk.profiles.item(0), half_y, NEW, sym=True), name)

    def rod_x(z, x0, x1, d, name):      # cylinder along X at (y=0, z)
        r = d / 2
        return revolve_xz([(x0, z), (x1, z), (x1, z + r), (x0, z + r)], name)

    def rod_z(x, z0, z1, d, name):      # cylinder along Z at (x, y=0)
        r = d / 2
        return revolve_xz([(x, z0), (x, z1), (x + r, z1), (x + r, z0)], name)

    def ell_z(x, z0, z1, a, b, name):   # elliptical rod along Z at (x, y=0): semi-axis a in X, b in Y
        sk = root.sketches.add(xy_plane(z0)); sk.name = name
        E = sk.sketchCurves.sketchEllipses
        if abs(a - b) < 1e-4: sk.sketchCurves.sketchCircles.addByCenterRadius(P3(mm(x), 0), mm(a))
        elif a > b: E.add(P3(mm(x), 0), P3(mm(x + a), 0), P3(mm(x), mm(b)))
        else: E.add(P3(mm(x), 0), P3(mm(x), mm(b)), P3(mm(x + a), 0))
        return named(extrude(sk.profiles.item(0), z1 - z0, NEW), name)

    def cone_y(x, z, y0, r0, y1, r1, name):    # frustum on an axis // Y at (x,z): radius r0 at y0, r1 at y1
        sk = root.sketches.add(xy_plane(z)); sk.name = name
        q = [P3(mm(x), mm(y0)), P3(mm(x), mm(y1)), P3(mm(x + r1), mm(y1)), P3(mm(x + r0), mm(y0))]
        lines = [sk.sketchCurves.sketchLines.addByTwoPoints(q[i], q[(i + 1) % 4]) for i in range(4)]
        ri = F.revolveFeatures.createInput(sk.profiles.item(0), lines[0], NEW)
        ri.setAngleExtent(False, V(2 * math.pi))
        return named(F.revolveFeatures.add(ri), name)

    def shape_sketch(y, x, z, size, hexagon, name):
        sk = root.sketches.add(xz_plane(y)); sk.name = name
        cx, cy = mm(x), mm(z) * s
        if hexagon:
            rc = mm(size) / math.sqrt(3)
            pts = [P3(cx + rc * math.cos(math.radians(60 * k)), cy + rc * math.sin(math.radians(60 * k))) for k in range(6)]
            for k in range(6): sk.sketchCurves.sketchLines.addByTwoPoints(pts[k], pts[(k + 1) % 6])
        else:
            sk.sketchCurves.sketchCircles.addByCenterRadius(P3(cx, cy), mm(size / 2))
        return min(sk.profiles, key=lambda p: p.areaProperties().area)

    def prism_y(x, z, size, y_center, half_len, name, hexagon=False):
        return named(extrude(shape_sketch(y_center, x, z, size, hexagon, name), half_len, NEW, sym=True), name)

    def loft_y(x, z, y0, size0, y1, size1, name, hexagon=False):
        li = F.loftFeatures.createInput(NEW)
        li.loftSections.add(shape_sketch(y0, x, z, size0, hexagon, name + ' a'))
        li.loftSections.add(shape_sketch(y1, x, z, size1, hexagon, name + ' b'))
        return named(F.loftFeatures.add(li), name)

    def combine(target, tools, op, keep=True):
        ci = F.combineFeatures.createInput(target, coll(tools))
        ci.operation = op; ci.isKeepToolBodies = keep
        return F.combineFeatures.add(ci)

    # ---------------- part geometry ----------------
    tol = P['PRINT_TOL']; h = tol / 2
    wr = P['WIRE_D'] / 2
    c = (P['N_WIRE'] - 1) / 2 * P['PITCH']          # half-distance between outer wire centres
    R_neck = wr + P['EDGE']
    R_fl, R_lip = R_neck + P['FL_OVER'], R_neck + P['LIP_OVER']
    NECK_L = P['WALL'] - P['NECK_PRELOAD']
    z_fl, z_neck = P['FL_T'], P['FL_T'] + NECK_L
    z_lip = z_neck + P['LIP_T']; z_tap = z_lip + P['LIP_TAPER']; z_end = z_tap + P['TAIL']
    wire_x = [-c + i * P['PITCH'] for i in range(P['N_WIRE'])]

    def build_part(name, dx, z0, zl, zt, ze):
        """dx = growth in X only (stadium half-length); Y is never grown (layer direction is exact).
        z0 = outer flange face; zl/zt/ze = lip end / taper end / tail end. Grip faces z_fl, z_neck stay nominal."""
        cc = c + dx
        b = named(extrude(stadium(z0, cc, R_fl, name + ' flange'), z_fl - z0, NEW), name)
        extrude(stadium(z_fl, cc, R_neck, name + ' neck'), NECK_L, JOIN, [b])
        extrude(stadium(z_neck, cc, R_lip, name + ' lip'), zl - z_neck, JOIN, [b])
        li = F.loftFeatures.createInput(NEW)
        li.loftSections.add(stadium(zl, cc, R_lip, name + ' taper start'))
        li.loftSections.add(stadium(zt, cc, R_neck, name + ' taper end'))
        combine(b, [F.loftFeatures.add(li).bodies.item(0)], JOIN, keep=False)
        extrude(stadium(zt, cc, R_neck, name + ' tail'), ze - zt, JOIN, [b])
        return b

    tools = []        # (cls, idx, body)
    def tool(cls, idx, b):
        tools.append((cls, idx, b)); return b

    # cavity: grown h per side in X (stadium length) and on the outer Z faces; Y nominal.
    zc0, zcl, zct, zce = -h, z_lip + h, z_tap + h, z_end + h
    cavity = tool('cavity', 0, build_part('TOOL cavity', h, zc0, zcl, zct, zce))
    x_fl, x_lip, x_neck = c + h + R_fl, c + h + R_lip, c + h + R_neck     # cavity X extents (tops when +X up)

    # ---------------- mold blocks ----------------
    X = c + R_fl + P['MX']; Z0 = -P['MZ']; Z1 = z_end + P['MZ']; T = P['HALF_T']
    hp = box(-X, X, 0, T, Z0, Z1, f'Mold {lo_tag} half +Y')
    hn = box(-X, X, -T, 0, Z0, Z1, f'Mold {lo_tag} half -Y')
    halves = [hp, hn]

    # wire shut-off grooves: elliptical (width in print plane gets +tol, depth in Y exact)
    ga, gb = P['PINCH'] * wr + h, P['PINCH'] * wr
    for i, x in enumerate(wire_x):
        tool('groove', i, ell_z(x, Z0, Z1, ga, gb, f'TOOL groove {i+1}'))

    # vents (rise along +X to the top face), placed at the cavity high points for the tilted casting
    rv = P['VENT_D'] / 2
    vent_z = [z_fl - P['VENT_SEAL_CLR'] - rv,               # flange rim, kept off the flange seal face z_fl
              z_neck + P['VENT_GRIP_CLR'] + rv,              # lip-ear rim corner, kept off the lip grip face z_neck
              zce - rv]                                      # tail end corner
    vent_x0 = [x_fl - 0.3, x_lip - 0.3, x_neck - 0.3]
    for i, (z, x0) in enumerate(zip(vent_z, vent_x0)):
        tool('vent', i, rod_x(z, x0, X + 1, P['VENT_D'], f'TOOL vent {i+1} z{z:.2f}'))

    # feed: 14G needle clamped in a split bore at the -Z face -> runner under the part -> 2 gate tabs
    x_run = -(x_fl + P['RUN_WALL'] + P['RUN_D'] / 2)
    z_run0 = Z0 + P['NEEDLE_L']
    z_gate_l = (z_neck + 0.3, zcl)                          # lip-ear gate, kept 0.3 off the grip face
    z_gate_f = (0.1, z_fl - 0.2)                            # flange gate, inside the flange thickness
    na, nb = (P['NEEDLE_OD'] + tol + P['NEEDLE_CLR_X']) / 2, P['NEEDLE_OD'] / 2 + P['NEEDLE_CLR_Y']
    tool('needle', 0, ell_z(x_run, Z0 - 1, z_run0 + 0.5, na, nb, 'TOOL needle bore'))
    tool('runner', 0, rod_z(x_run, z_run0, z_gate_l[1], P['RUN_D'], 'TOOL runner'))
    gy = P['GATE_Y']
    tool('gate', 0, box(x_run, -x_fl + 0.15, -gy, gy, z_gate_f[0], z_gate_f[1], 'TOOL gate flange'))
    tool('gate', 1, box(x_run, -x_lip + 0.15, -gy, gy, z_gate_l[0], z_gate_l[1], 'TOOL gate lip ear'))

    # bolts: hole through both, counterbore +Y face, hex nut trap -Y face, elephant-foot chamfers on bed faces
    ch = P['BED_CHAMF']
    for k, (bx, bz) in enumerate(BOLTS):
        tool('bolt', k, prism_y(bx, bz, P['BOLT_D'] + tol, 0, T + 1, f'TOOL bolt {k+1}'))
        cbd = P['CB_D'] + tol
        tool('cb', k, prism_y(bx, bz, cbd, T, P['CB_L'], f'TOOL counterbore {k+1}'))
        tool('cbch', k, loft_y(bx, bz, T + 0.01, cbd + 2 * ch + 0.02, T - ch, cbd, f'TOOL cb chamfer {k+1}'))
        naf = P['NUT_AF'] + tol
        tool('nut', k, prism_y(bx, bz, naf, -T, P['NUT_L'], f'TOOL nut trap {k+1}', hexagon=True))
        tool('nutch', k, loft_y(bx, bz, -T - 0.01, naf + 2 * ch + 0.02, -T + ch, naf, f'TOOL nut chamfer {k+1}', hexagon=True))

    for k, pz in enumerate(PRYS):
        tool('pry', k, box(-X - 1, -X + P['PRY_D'], -1, 1, pz - P['PRY_W'] / 2, pz + P['PRY_W'] / 2, f'TOOL pry slot {k+1}'))

    # cut everything that is a hole
    for cls, idx, b in tools:
        combine(hn if cls in ('nut', 'nutch') else hp if cls in ('cb', 'cbch') else hp, [b], CUT)
        if cls not in ('nut', 'nutch', 'cb', 'cbch'): combine(hn, [b], CUT)

    # ---------------- sealing land, relief, overflow moat (-Y half only) ----------------
    def land_boxes(g):
        W, Wv = P['LAND_W'], P['LAND_W_VENT']
        bx = [(-(c + ga + W + g), c + ga + W + g, Z0, Z1),                          # wire-groove corridor
              (-(x_fl + W + g), x_fl + W + g, zc0 - W - g, zce + W + g)]            # cavity
        xv = x_fl + W + P['VENT_LAND_RUN']; Wo = P['LAND_W_VENT_OUT']
        for z in vent_z:
            bx.append((0, xv + g, z - rv - Wv - g, z + rv + Wv + g))            # vents: 1.5 land near the cavity
            if Wo > 0: bx.append((0, X, z - rv - Wo - g, z + rv + Wo + g))      # optional narrow land to the +X face
        bx.append((x_run - P['RUN_D'] / 2 - Wv - g, 0, Z0, z_gate_l[1] + Wv + g))  # needle, runner, gates
        clip = lambda a, lo, hi: max(lo, min(hi, a))
        return [(clip(a, -X, X), clip(b_, -X, X), clip(p, Z0, Z1), clip(q, Z0, Z1)) for a, b_, p, q in bx]

    R_ = P['RELIEF']
    relief = box(-X, X, -R_, 0.1, Z0, Z1, 'TOOL relief')   # block-sized so land widths measure inside the block
    lands = [box(a, b_, -R_ - 0.5, 0.5, p, q, 'land') for a, b_, p, q in land_boxes(0)]
    cf = combine(relief, lands, CUT, keep=False)           # the field splits into several bodies: keep them all
    reliefs = [cf.bodies.item(i) for i in range(cf.bodies.count)]
    for i, b in enumerate(reliefs): b.name = f'TOOL relief {i+1}'; tool('relief', i, b)
    combine(hn, reliefs, CUT)
    g0, g1 = P['TRAP_GAP'], P['TRAP_GAP'] + P['TRAP_W']
    outer = [box(a, b_, -R_ - P['TRAP_D'], -R_ + 0.05, p, q, 'moat') for a, b_, p, q in land_boxes(g1)]
    moat = outer[0]; combine(moat, outer[1:], JOIN, keep=False); moat.name = 'TOOL overflow moat'
    inner = [box(a, b_, -R_ - P['TRAP_D'] - 0.5, 0.5, p, q, 'moat inner') for a, b_, p, q in land_boxes(g0)]
    cf = combine(moat, inner, CUT, keep=False)
    moats = [cf.bodies.item(i) for i in range(cf.bodies.count)]
    for i, b in enumerate(moats): b.name = f'TOOL overflow moat {i+1}'; tool('moat', i, b)
    combine(hn, moats, CUT)

    # ---------------- registration keys: cones on +Y, constant-offset sockets in -Y ----------------
    r0, r1, H, kc, gtip = P['KEY_R'], P['KEY_TOP_R'], P['KEY_H'], P['KEY_CLR'], P['KEY_TIP_GAP']
    slope = (r0 - r1) / H
    for k, (kx, kz) in enumerate(KEYS):
        boss = cone_y(kx, kz, 0, r0, -H, r1, f'key {k+1}')
        combine(hp, [boss], JOIN, keep=False)
        tool('socket', k, cone_y(kx, kz, 0.2, r0 + kc + 0.2 * slope, -H - gtip, r1 + kc - gtip * slope, f'TOOL key socket {k+1}'))
        combine(hn, [tools[-1][2]], CUT)

    # ---------------- final part, wires ----------------
    part = build_part(f'Silicone grommet {lo_tag}', 0, 0, z_lip, z_tap, z_end)
    sk = root.sketches.add(xy_plane(Z0 - 20)); sk.name = 'Wires'
    for x in wire_x: sk.sketchCurves.sketchCircles.addByCenterRadius(P3(mm(x), 0), mm(wr))
    wf = extrude([p for p in sk.profiles], (Z1 - Z0) + 40, NEW)
    wires = [wf.bodies.item(i) for i in range(wf.bodies.count)]
    for i, w in enumerate(wires): w.name = f'Wire {i+1}'
    combine(part, wires, CUT)

    common = []
    if P['EXPORT_COMMON']:
        common = build_common(P, X, Z0, Z1, T, ga, gb, box, ell_z, cone_y, poly_xz, combine, JOIN, CUT)

    # ---------------- appearance ----------------
    lib = app.materialLibraries.itemByName('Fusion Appearance Library')
    def ap(n):
        a = design.appearances.itemByName(n)
        return a if a else design.appearances.addByCopy(lib.appearances.itemByName(n), n)
    try:
        part.appearance = ap('Rubber - Soft')
        for b in [hp, hn] + [b for _, b in common]: b.appearance = ap('Plastic - Matte (White)')
        for w, col in zip(wires, ('Red', 'White', 'Yellow', 'Blue', 'Green')): w.appearance = ap(f'Paint - Enamel Glossy ({col})')
    except Exception:
        pass
    for _, _, b in tools: b.isLightBulbOn = False

    ctx = dict(P=P, X=X, Z0=Z0, Z1=Z1, T=T, hp=hp, hn=hn, part=part, wires=wires, cavity=cavity, tools=tools,
               vent_z=vent_z, x_fl=x_fl, x_lip=x_lip, x_neck=x_neck, z_fl=z_fl, z_neck=z_neck, zc0=zc0, zcl=zcl, zce=zce,
               ga=ga, gb=gb, c=c, R_neck=R_neck, R_lip=R_lip, R_fl=R_fl, NECK_L=NECK_L, z_end=z_end, x_run=x_run, lo_tag=lo_tag)
    report = dict(variant=lo_tag)
    report['_dims'] = dict(
        neck=f'{2*(c+R_neck):.2f} x {2*R_neck:.2f} x L{NECK_L:.2f}', flange=f'{2*(c+R_fl):.1f} x {2*R_fl:.1f} x {P["FL_T"]}',
        lip=f'{2*(c+R_lip):.2f} x {2*R_lip:.2f} x {P["LIP_T"]}', lip_over=P['LIP_OVER'],
        body_hole=f'{2*(c+R_neck)-P["HOLE_UNDER"]:.1f} x {2*R_neck-P["HOLE_UNDER"]:.1f} obround',
        connector_check=(f'CHECK: every body-side connector must pass the body hole '
                         f'{2*(c+R_neck)-P["HOLE_UNDER"]:.1f} x {2*R_neck-P["HOLE_UNDER"]:.1f} obround (with the wires already through it). '
                         f'If a connector is bigger, grow EDGE/PITCH (neck) and the hole together.'),
        mold=f'{2*X:.1f} x {2*T:.0f} x {Z1-Z0:.1f}', part_len=round(z_end, 2),
        groove_cad=f'{2*ga:.3f} wide (X) x {2*gb:.3f} deep (Y, both halves)', needle_bore=f'{2*na:.3f} x {2*nb:.3f}',
        vents_z=[round(z, 3) for z in vent_z], runner_x=round(x_run, 3),
        bolt_hole=P['BOLT_D'] + tol, nut_af=P['NUT_AF'] + tol, key_clearance_radial=kc)
    if P['CHECK']:
        report['check'] = check(app, design, ctx)
    if P['EXPORT']:
        report['files'] = export(design, P, ctx, common)
    return report


def build_common(P, X, Z0, Z1, T, ga, gb, box, ell_z, cone_y, poly_xz, combine, JOIN, CUT):
    """coupons + casting stand (variant independent)"""
    out = []
    # shut-off coupon (print x2, groove face up): 5 groove widths, depth fixed (Y is exact)
    cx0 = X + 25
    cp = box(cx0, cx0 + 32, 0, 6, 0, 12, 'Shut-off coupon (print x2)')
    widths = [round(2 * ga + 0.1 * k, 3) for k in (-2, -1, 0, 1, 2)]
    for i, w in enumerate(widths):
        g = ell_z(cx0 + 4 + 6 * i, -1, 13, w / 2, gb, f'coupon groove {w}')
        combine(cp, [g], CUT, keep=False)
    combine(cp, [box(cx0, cx0 + 2, 4, 6.1, -1, 13, 'mark')], CUT, keep=False)
    out.append(('shutoff_coupon_print2', cp))
    # key coupon: one cone boss + a strip of 5 sockets (radial clearance 0.00 .. 0.20)
    r0, r1, H, gtip = P['KEY_R'], P['KEY_TOP_R'], P['KEY_H'], P['KEY_TIP_GAP']
    slope = (r0 - r1) / H
    kz = 30
    kb = box(cx0, cx0 + 12, 0, 4, kz, kz + 12, 'Key coupon boss')
    combine(kb, [cone_y(cx0 + 6, kz + 6, 0, r0, -H, r1, 'kc')], JOIN, keep=False)
    out.append(('key_coupon_boss', kb))
    ks = box(cx0, cx0 + 50, -5, 0, kz + 16, kz + 28, 'Key coupon sockets')
    for i, kc in enumerate((0.0, 0.05, 0.10, 0.15, 0.20)):
        so = cone_y(cx0 + 5 + 10 * i, kz + 22, 0.2, r0 + kc + 0.2 * slope, -H - gtip, r1 + kc - gtip * slope, 'ks')
        combine(ks, [so], CUT, keep=False)
    combine(ks, [box(cx0 - 0.1, cx0 + 2, -1.0, 0.1, kz + 16 - 0.1, kz + 18, 'mark')], CUT, keep=False)
    out.append(('key_coupon_sockets', ks))
    # casting stand: mold sits on its -X face, tilted CAST_TILT with the +Z (lip) end up; raised STAND_H
    th = math.radians(P['CAST_TILT']); S = P['STAND_H']; zs = Z0 - P['STAND_STOP']
    yw = T + P['RAIL_GAP'] + P['RAIL_W']
    st = poly_xz([(-X, zs), (-X, Z1), (-X - S - (Z1 - zs) * math.tan(th), Z1), (-X - S, zs)], yw, 'Casting stand')
    parts = [box(-X - 0.1, -X + P['RAIL_H'], T + P['RAIL_GAP'], yw, zs, Z1, 'rail'),
             box(-X - 0.1, -X + P['RAIL_H'], -yw, -(T + P['RAIL_GAP']), zs, Z1, 'rail'),
             box(-X - 0.1, -X + P['STAND_STOP'], -yw, yw, zs, Z0, 'stop')]
    combine(st, parts, JOIN, keep=False)
    out.append(('casting_stand', st))
    return out


def check(app, design, ctx):
    P = ctx['P']; mm = lambda v: v / 10.0
    mmgr = app.measureManager
    rep = {}
    root = design.rootComponent
    rep['lumps'] = {b.name: b.lumps.count for b in root.bRepBodies if not b.name.startswith('TOOL')
                    and b.name not in ('land', 'moat', 'moat inner')}
    tb = adsk.fusion.TemporaryBRepManager.get()
    def inter_vol(a, b):
        try:
            ta, tb_ = tb.copy(a), tb.copy(b)
            tb.booleanOperation(ta, tb_, adsk.fusion.BooleanTypes.IntersectionBooleanType)
            return round(ta.volume * 1000, 4)
        except Exception:
            return 0.0
    rep['part_x_mold_mm3'] = {h.name: inter_vol(ctx['part'], h) for h in (ctx['hp'], ctx['hn'])}
    rep['wires_x_mold_mm3(pinch)'] = round(sum(inter_vol(w, h) for w in ctx['wires'] for h in (ctx['hp'], ctx['hn'])), 4)

    tools = ctx['tools']
    allowed = {frozenset(p) for p in [('cavity', 'groove'), ('cavity', 'vent'), ('cavity', 'gate'), ('runner', 'gate'),
                                      ('runner', 'needle'), ('relief', 'bolt'), ('relief', 'socket'), ('relief', 'pry'),
                                      ('relief', 'moat'), ('relief', 'nut'), ('relief', 'nutch'),
                                      ('vent', 'moat')]}   # vents run through the relief beyond their short land
    same_idx = {frozenset(p) for p in [('bolt', 'cb'), ('bolt', 'cbch'), ('cb', 'cbch'), ('bolt', 'nut'), ('bolt', 'nutch'), ('nut', 'nutch')]}
    def gap_bb(a, b):
        A, B = a.boundingBox, b.boundingBox
        return max(B.minPoint.x - A.maxPoint.x, A.minPoint.x - B.maxPoint.x, B.minPoint.y - A.maxPoint.y,
                   A.minPoint.y - B.maxPoint.y, B.minPoint.z - A.maxPoint.z, A.minPoint.z - B.maxPoint.z)
    pairs = []
    for i in range(len(tools)):
        for j in range(i + 1, len(tools)):
            (ca, ia, a), (cb, ib, b) = tools[i], tools[j]
            key = frozenset((ca, cb))
            if key in allowed or (ia == ib and key in same_idx) or 'relief' in key: continue
            if gap_bb(a, b) > 0.3: continue
            d = mmgr.measureMinimumDistance(a, b).value * 10
            pairs.append((round(d, 3), a.name, b.name))
    pairs.sort()
    rep['min_walls_between_features_mm'] = pairs[:14]
    rep['walls_below_1mm'] = [p for p in pairs if p[0] < 1.0]
    # land width = distance from the relief (field) to each cavity-side feature
    reliefs = [b for c_, _, b in tools if c_ == 'relief']
    lw = {}
    for c_, i, b in tools:
        if c_ in ('cavity', 'groove', 'vent', 'runner', 'gate', 'needle'):
            lw[b.name] = round(min(mmgr.measureMinimumDistance(r, b).value * 10 for r in reliefs), 3)
    rep['relief_bodies'] = len(reliefs)
    rep['land_width_mm'] = lw
    hn = ctx['hn']; X, Z0, Z1, T = ctx['X'], ctx['Z0'], ctx['Z1'], ctx['T']
    def inside(body, x, y, z):
        return body.pointContainment(adsk.core.Point3D.create(mm(x), mm(y), mm(z))) != adsk.fusion.PointContainment.PointOutsidePointContainment
    # rigid-plate land pressure, equal bolt tension: p = a + b*dx + c*dz on the land (y=0 solid of the -Y half)
    pts = []
    st = 0.5
    nx, nz = int(2 * X / st), int((Z1 - Z0) / st)
    for i in range(nx):
        for j in range(nz):
            x, z = -X + st * (i + 0.5), Z0 + st * (j + 0.5)
            if inside(hn, x, -0.02, z): pts.append((x, z))
    A = len(pts); xc = sum(p[0] for p in pts) / A; zc = sum(p[1] for p in pts) / A
    Sxx = sum((p[0] - xc) ** 2 for p in pts); Szz = sum((p[1] - zc) ** 2 for p in pts); Sxz = sum((p[0] - xc) * (p[1] - zc) for p in pts)
    nb_ = len(BOLTS); Mx = sum(bx - xc for bx, _ in BOLTS); Mz = sum(bz - zc for _, bz in BOLTS)
    det = Sxx * Szz - Sxz ** 2
    bb = (Mx * Szz - Mz * Sxz) / det; cc = (Mz * Sxx - Mx * Sxz) / det; aa = nb_ / A
    ratio = [1 + (bb * (x - xc) + cc * (z - zc)) / aa for x, z in pts]
    def at(x, z): return round(1 + (bb * (x - xc) + cc * (z - zc)) / aa, 2)
    rep['land_pressure'] = dict(area_mm2=round(A * st * st, 1), land_centroid=(round(xc, 2), round(zc, 2)),
                                bolt_centroid=(round(sum(b[0] for b in BOLTS) / nb_, 2), round(sum(b[1] for b in BOLTS) / nb_, 2)),
                                min_x_mean=round(min(ratio), 2), max_x_mean=round(max(ratio), 2),
                                at_cavity_rims={'(+13.5,4)': at(13.5, 4), '(+13.5,-1.4)': at(13.5, -1.4), '(-13.5,4)': at(-13.5, 4),
                                                '(0,-10)wire exit': at(0, Z0 + 0.5), '(0,18.5)wire exit': at(0, Z1 - 0.5)})
    moats = [b for c_, _, b in tools if c_ == 'moat']
    rep['moat_bodies'] = len(moats)
    rep['moat_to_bolts_keys_pry_mm'] = round(min(mmgr.measureMinimumDistance(m, b).value * 10 for m in moats for c_, _, b in tools
                                                  if c_ in ('bolt', 'socket', 'pry')), 3)
    probes = [(X - 1, Z0 + 1), (-X + 1, Z0 + 1), (X - 1, Z1 - 1), (-X + 1, Z1 - 1)]   # the 4 field corners
    rep['relief_probe(-Y face lowered by RELIEF at 4 field corners)'] = all(
        (not inside(hn, fx, -P['RELIEF'] + 0.02, fz)) and inside(hn, fx, -P['RELIEF'] - 0.02, fz) for fx, fz in probes)
    rep['land_top_at_y0'] = inside(hn, 0, -0.02, ctx['Z0'] + 0.5) is False and inside(hn, ctx['c'] + ctx['ga'] + 1.0, -0.02, ctx['Z0'] + 0.5)
    # walls to the outer faces (OBB per tool; faces a tool is meant to exit through are skipped)
    exits = dict(groove={'Z0', 'Z1'}, vent={'+X'}, needle={'Z0'}, bolt={'+Y', '-Y'}, cb={'+Y'}, cbch={'+Y'},
                 nut={'-Y'}, nutch={'-Y'}, pry={'-X'}, cavity=set(), runner=set(), gate=set(), socket=set())
    vx, vy = adsk.core.Vector3D.create(1, 0, 0), adsk.core.Vector3D.create(0, 1, 0)
    face_w = []
    for c_, i, b in tools:
        if c_ not in exits: continue
        o = mmgr.getOrientedBoundingBox(b, vx, vy); cp = o.centerPoint
        ex = dict(xmin=cp.x * 10 - o.length * 5, xmax=cp.x * 10 + o.length * 5, ymin=cp.y * 10 - o.width * 5,
                  ymax=cp.y * 10 + o.width * 5, zmin=cp.z * 10 - o.height * 5, zmax=cp.z * 10 + o.height * 5)
        walls = {'+X': X - ex['xmax'], '-X': ex['xmin'] + X, '+Y': T - ex['ymax'], '-Y': ex['ymin'] + T,
                 'Z1': Z1 - ex['zmax'], 'Z0': ex['zmin'] - Z0}
        for f, w in walls.items():
            if f not in exits[c_]: face_w.append((round(w, 3), b.name, f))
        if c_ == 'groove' and i == 0:
            rep['groove_tool_profile_mm'] = dict(width_X=round(o.length * 10, 3), depth_Y_total=round(o.width * 10, 3))
    face_w.sort()
    rep['min_walls_to_outer_faces_mm'] = face_w[:6]
    # air: cavity ceiling/floor at y=0 in the tilted casting orientation
    th = math.radians(P['CAST_TILT']); cu, su = math.cos(th), math.sin(th)
    cav = ctx['cavity']
    vents = [b for c_, _, b in tools if c_ == 'vent']; gates = [b for c_, _, b in tools if c_ == 'gate']
    def edge(z, sign):
        lo, hi = 0.0, X
        for _ in range(16):
            m = (lo + hi) / 2
            if inside(cav, sign * m, 0, z): lo = m
            else: hi = m
        return sign * lo
    zs = [ctx['zc0'] + 0.01 + 0.05 * k for k in range(int((ctx['zce'] - ctx['zc0'] - 0.02) / 0.05) + 1)]
    top = [(z, edge(z, 1)) for z in zs]; bot = [(z, edge(z, -1)) for z in zs]
    ht = [x * cu + z * su for z, x in top]
    peaks = [k for k in range(len(ht)) if (k == 0 or ht[k] >= ht[k - 1]) and (k == len(ht) - 1 or ht[k] >= ht[k + 1])]
    hp_rep = []
    for k in peaks:
        cov = [ht[j] for j in range(len(top)) if abs(top[j][0] - top[k][0]) < 1.5
               and any(inside(v, top[j][1] - 0.02, 0, top[j][0]) for v in vents)]
        hp_rep.append(dict(z=round(top[k][0], 2), x=round(top[k][1], 3),
                           vented=bool(cov), air_left_mm=round(ht[k] - max(cov), 3) if cov else None))
    rep['cavity_high_points'] = hp_rep
    hb = [x * cu + z * su for z, x in bot]
    lows = [k for k in range(len(hb)) if (k == 0 or hb[k] <= hb[k - 1]) and (k == len(hb) - 1 or hb[k] <= hb[k + 1])]
    lrep = []
    for k in lows:
        cov = [hb[j] for j in range(len(bot)) if abs(bot[j][0] - bot[k][0]) < 1.5
               and any(inside(g, bot[j][1] + 0.02, 0, bot[j][0]) for g in gates)]
        lrep.append(dict(z=round(bot[k][0], 2), x=round(bot[k][1], 3), gated=bool(cov),
                         gate_above_low_mm=round(min(cov) - hb[k], 3) if cov else None))
    rep['cavity_low_points'] = lrep
    return rep


def export(design, P, ctx, common):
    em = design.exportManager
    d = P['OUT_DIR']; os.makedirs(d, exist_ok=True)
    pre = f"{P['PREFIX']}_{ctx['lo_tag']}_"
    files = []
    def stl(b, fn):
        path = os.path.join(d, fn)
        o = em.createSTLExportOptions(b, path)
        o.meshRefinement = adsk.fusion.MeshRefinementSettings.MeshRefinementHigh
        em.execute(o); files.append(path)
    stl(ctx['hp'], pre + 'mold_half_pY.stl')
    stl(ctx['hn'], pre + 'mold_half_mY.stl')
    stl(ctx['part'], pre + 'grommet_ref.stl')
    for nm, b in common:
        stl(b, f"{P['PREFIX']}_{nm}.stl")
    f3d = os.path.join(d, pre + 'wire_grommet_mold.f3d')
    em.execute(em.createFusionArchiveExportOptions(f3d)); files.append(f3d)
    return files
