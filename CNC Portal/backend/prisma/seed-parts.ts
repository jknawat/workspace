import { prisma } from "../src/lib/prisma.js";

// Example parts so the library isn't empty on a fresh database. They're
// made-up data (no files attached) — delete them from the part page once
// real parts are in. Only runs when the Part table is empty.

type J = [jobNo: string, rev: string, start: string, finish: string | null, qty: number, scrap: number,
  machine: string, operator: string, setupH: number, cycleMin: number, setupCost: number, perPart: number];
type N = [date: string, severity: "info" | "issue" | "critical", text: string, jobNo: string | null, resolved: boolean];

interface SeedPart {
  partNo: string; revision: string; name: string; project: string; materialId: string; process: string;
  finish: string; tolerance: string; size: [number, number, number]; massG: number; threadedHoles: number;
  camProgram: string; fixture: string;
  revisions: [rev: string, date: string, change: string][];
  jobs: J[];
  notes: N[];
}

const PARTS: SeedPart[] = [
  {
    partNo: "X6-ARM-001", revision: "C", name: "Arm clamp, upper", project: "X6 drone", materialId: "al7075",
    process: "milling-3axis", finish: "anodize-black", tolerance: "precision", size: [62, 38, 18], massG: 31,
    threadedHoles: 4, camProgram: "O1204_X6ARM001_C", fixture: "Soft jaws SJ-12 (2-up)",
    revisions: [
      ["A", "2025-09-10", "First release"],
      ["B", "2026-01-15", "Clamp slot widened 0.2 mm for tube tolerance"],
      ["C", "2026-06-02", "Added M3 drain hole, chamfer on outer edge"],
    ],
    jobs: [
      ["J-25-0412", "A", "2025-10-06", "2025-10-20", 24, 2, "VMC-1 Haas VF-2", "Somchai", 3.5, 14.2, 6200, 310],
      ["J-26-0108", "B", "2026-02-02", "2026-02-13", 60, 1, "VMC-1 Haas VF-2", "Somchai", 2.5, 11.8, 4400, 268],
      ["J-26-0377", "C", "2026-07-01", "2026-07-11", 80, 0, "VMC-2 Brother S700", "Anan", 2.0, 10.6, 3900, 255],
    ],
    notes: [
      ["2025-10-18", "issue", "2 pcs scrapped: clamp slot oversize after anodize. Machine slot to −0.02 before anodize.", "J-25-0412", true],
      ["2026-07-10", "info", "Brother S700 with 2-up soft jaws is ~10% faster than VF-2. Prefer it.", "J-26-0377", true],
    ],
  },
  {
    partNo: "X6-MNT-014", revision: "B", name: "Motor mount plate", project: "X6 drone", materialId: "al6061",
    process: "milling-3axis", finish: "anodize-clear", tolerance: "standard", size: [48, 48, 6], massG: 19,
    threadedHoles: 4, camProgram: "O1188_X6MNT014_B", fixture: "Vacuum plate VP-1 (6-up)",
    revisions: [
      ["A", "2025-08-01", "First release"],
      ["B", "2026-03-20", "Motor bolt circle changed 16→19 mm"],
    ],
    jobs: [
      ["J-25-0301", "A", "2025-08-18", "2025-08-29", 40, 0, "VMC-1 Haas VF-2", "Anan", 2.0, 6.5, 3200, 118],
      ["J-26-0214", "B", "2026-04-06", "2026-04-15", 120, 3, "VMC-2 Brother S700", "Anan", 1.5, 5.1, 3500, 96],
    ],
    notes: [
      ["2026-04-14", "issue", "3 pcs warped after vacuum release (6 mm plate). Leave 0.3 mm, flip, finish both faces.", "J-26-0214", false],
    ],
  },
  {
    partNo: "G2-SFT-003", revision: "A", name: "Gimbal pitch shaft", project: "Gimbal G2", materialId: "ss304",
    process: "turning", finish: "as-machined", tolerance: "high-precision", size: [8, 8, 42], massG: 15,
    threadedHoles: 1, camProgram: "L0042_G2SFT003_A", fixture: "Collet Ø8",
    revisions: [["A", "2026-02-11", "First release"]],
    jobs: [["J-26-0150", "A", "2026-02-23", "2026-03-04", 30, 4, "Lathe-1 Okuma LB3000", "Wichai", 3.0, 9.0, 4800, 210]],
    notes: [
      ["2026-03-03", "critical", "4 pcs out on bearing seat Ø8 h6 (+0.012). Needs grinding allowance or finish pass with new insert. Check with QC before next run.", "J-26-0150", false],
    ],
  },
  {
    partNo: "G2-HSG-010", revision: "D", name: "Gimbal yaw housing", project: "Gimbal G2", materialId: "al6061",
    process: "milling-5axis", finish: "anodize-black", tolerance: "precision", size: [72, 64, 40], massG: 88,
    threadedHoles: 9, camProgram: "O5110_G2HSG010_C", fixture: "Dovetail DT-50",
    revisions: [
      ["A", "2025-11-02", "First release"],
      ["B", "2026-01-20", "Wall thickened 1.2→1.6 mm"],
      ["C", "2026-05-09", "Cable pass-through added"],
      ["D", "2026-10-28", "Bearing bore Ø22 → Ø24, new motor"],
    ],
    jobs: [
      ["J-25-0520", "A", "2025-11-17", "2025-12-05", 6, 1, "5AX-1 DMG DMU 50", "Prasert", 7.0, 48, 15800, 1620],
      ["J-26-0098", "B", "2026-02-02", "2026-02-18", 12, 0, "5AX-1 DMG DMU 50", "Prasert", 5.5, 41, 12600, 1410],
      ["J-26-0290", "C", "2026-05-25", "2026-06-09", 20, 1, "5AX-1 DMG DMU 50", "Prasert", 5.0, 38, 11800, 1330],
    ],
    notes: [
      ["2025-12-04", "issue", "Thin wall chatter at 1.2 mm — fixed in Rev B.", "J-25-0520", true],
      ["2026-10-28", "info", "Rev D not yet machined. CAM program is still Rev C — bore op must be re-posted.", null, false],
    ],
  },
  {
    partNo: "FX-JIG-007", revision: "A", name: "Arm drilling jig", project: "Shop fixtures", materialId: "s45c",
    process: "milling-3axis", finish: "black-oxide", tolerance: "precision", size: [160, 90, 25], massG: 1650,
    threadedHoles: 6, camProgram: "O9007_FXJIG007_A", fixture: 'Vise 6"',
    revisions: [["A", "2025-07-02", "First release"]],
    jobs: [["J-25-0233", "A", "2025-07-07", "2025-07-18", 2, 0, "VMC-1 Haas VF-2", "Somchai", 3.0, 95, 5200, 2450]],
    notes: [],
  },
  {
    partNo: "X6-SPC-022", revision: "A", name: "Battery tray spacer", project: "X6 drone", materialId: "pom",
    process: "turning", finish: "as-machined", tolerance: "standard", size: [12, 12, 15], massG: 2,
    threadedHoles: 0, camProgram: "L0051_X6SPC022_A", fixture: "Collet Ø12, bar feeder",
    revisions: [["A", "2026-04-01", "First release"]],
    jobs: [
      ["J-26-0230", "A", "2026-04-13", "2026-04-17", 400, 6, "Lathe-1 Okuma LB3000", "Wichai", 1.0, 1.1, 1500, 14],
      ["J-26-0455", "A", "2026-11-10", null, 600, 0, "Lathe-1 Okuma LB3000", "Wichai", 0.8, 1.0, 1200, 13],
    ],
    notes: [],
  },
];

export async function seedParts() {
  if ((await prisma.part.count()) > 0) {
    console.log("Parts already seeded, skipping.");
    return;
  }
  for (const p of PARTS) {
    await prisma.part.create({
      data: {
        partNo: p.partNo, revision: p.revision, name: p.name, project: p.project, materialId: p.materialId,
        process: p.process, finish: p.finish, tolerance: p.tolerance,
        sizeXMm: p.size[0], sizeYMm: p.size[1], sizeZMm: p.size[2], massG: p.massG,
        threadedHoles: p.threadedHoles, camProgram: p.camProgram, fixture: p.fixture,
        revisions: { create: p.revisions.map(([revision, date, change]) => ({ revision, date: new Date(date), change })) },
        jobs: {
          create: p.jobs.map(([jobNo, revision, start, finish, quantity, scrap, machine, operator, setupHours, cycleMinPerPart, setupCost, perPartCost]) => ({
            jobNo, revision, startDate: new Date(start), finishDate: finish ? new Date(finish) : null, quantity, scrap,
            machine, operator, setupHours, cycleMinPerPart, setupCost, perPartCost,
          })),
        },
        qualityNotes: {
          create: p.notes.map(([date, severity, text, jobNo, resolved]) => ({ date: new Date(date), severity, text, jobNo, resolved })),
        },
      },
    });
  }
  console.log(`Seeded ${PARTS.length} example parts.`);
}
