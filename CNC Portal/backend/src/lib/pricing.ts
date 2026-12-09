import { MATERIALS, type MaterialGroup, type MaterialId } from "../data/materials.js";

export type Process = "milling-3axis" | "milling-5axis" | "turning";
export type Complexity = "simple" | "moderate" | "complex";
export type ToleranceClass = "standard" | "precision" | "high-precision";
export type SurfaceFinish =
  | "as-machined"
  | "bead-blast"
  | "anodize-clear"
  | "anodize-black"
  | "black-oxide"
  | "powder-coat"
  | "polish";

export const PROCESSES: Process[] = ["milling-3axis", "milling-5axis", "turning"];
export const COMPLEXITIES: Complexity[] = ["simple", "moderate", "complex"];
export const TOLERANCES: ToleranceClass[] = ["standard", "precision", "high-precision"];
export const FINISHES: SurfaceFinish[] = [
  "as-machined",
  "bead-blast",
  "anodize-clear",
  "anodize-black",
  "black-oxide",
  "powder-coat",
  "polish",
];

export interface QuoteInput {
  partName: string;
  materialId: MaterialId;
  process: Process;
  /** finished-part bounding box, mm. For turning, Z is the spindle axis. */
  bboxXMm: number;
  bboxYMm: number;
  bboxZMm: number;
  /** finished-part volume; estimated from the bounding box when omitted */
  partVolumeCm3?: number | null;
  /** finished-part surface area; estimated from the bounding box when omitted */
  surfaceAreaCm2?: number | null;
  complexity: Complexity;
  tolerance: ToleranceClass;
  finish: SurfaceFinish;
  threadedHoles: number;
  quantity: number;
}

export interface QuoteLine {
  label: string;
  amount: number;
  detail?: string;
}

export interface PriceBreak {
  quantity: number;
  unitPrice: number;
}

export interface QuoteResult {
  unitPrice: number;
  quantity: number;
  /** one-time setup, CAM programming, finishing lot and FAI charges (pre-margin) */
  setupCost: number;
  grandTotal: number;
  currency: "THB";
  machiningMinPerPart: number;
  partMassG: number;
  stockDescription: string;
  geometryEstimated: boolean;
  estimatedLeadTimeDays: number;
  breakdown: QuoteLine[];
  priceBreaks: PriceBreak[];
}

// ---------------------------------------------------------------------------
// Shop constants (THB). Tune these to the real shop's rates.
// ---------------------------------------------------------------------------

interface ProcessSpec {
  label: string;
  ratePerHour: number;
  setups: Record<Complexity, number>;
  /** multiplier on cutting time (5-axis reaches features with shorter tools) */
  timeFactor: number;
  /** multiplier on roughing MRR (turning removes stock faster than milling) */
  mrrFactor: number;
  /** multiplier on CAM programming effort */
  programmingFactor: number;
  baseLeadDays: number;
  /** max envelope [x, y, z] mm; for turning: [diameter, diameter, length] */
  maxEnvelopeMm: [number, number, number];
}

export const PROCESS_SPECS: Record<Process, ProcessSpec> = {
  "milling-3axis": {
    label: "3-axis CNC milling",
    ratePerHour: 1_200,
    setups: { simple: 2, moderate: 3, complex: 4 },
    timeFactor: 1,
    mrrFactor: 1,
    programmingFactor: 1,
    baseLeadDays: 5,
    maxEnvelopeMm: [800, 500, 500],
  },
  "milling-5axis": {
    label: "5-axis CNC milling",
    ratePerHour: 2_600,
    setups: { simple: 1, moderate: 1, complex: 2 },
    timeFactor: 0.85,
    mrrFactor: 1,
    programmingFactor: 1.6,
    baseLeadDays: 7,
    maxEnvelopeMm: [500, 500, 400],
  },
  turning: {
    label: "CNC turning",
    ratePerHour: 1_000,
    setups: { simple: 1, moderate: 2, complex: 2 },
    timeFactor: 1,
    mrrFactor: 1.5,
    programmingFactor: 0.7,
    baseLeadDays: 4,
    maxEnvelopeMm: [300, 300, 500],
  },
};

const ALL_METALS: MaterialGroup[] = ["aluminum", "steel", "stainless", "copper", "titanium"];

interface FinishSpec {
  basePerPart: number;
  perCm2: number;
  lotCharge: number;
  extraDays: number;
  allowed: MaterialGroup[] | "all";
}

export const FINISH_SPECS: Record<SurfaceFinish, FinishSpec> = {
  "as-machined": { basePerPart: 0, perCm2: 0, lotCharge: 0, extraDays: 0, allowed: "all" },
  "bead-blast": { basePerPart: 30, perCm2: 0.12, lotCharge: 500, extraDays: 1, allowed: ALL_METALS },
  "anodize-clear": { basePerPart: 50, perCm2: 0.25, lotCharge: 900, extraDays: 3, allowed: ["aluminum"] },
  "anodize-black": { basePerPart: 60, perCm2: 0.3, lotCharge: 900, extraDays: 3, allowed: ["aluminum"] },
  "black-oxide": { basePerPart: 35, perCm2: 0.15, lotCharge: 700, extraDays: 2, allowed: ["steel"] },
  "powder-coat": {
    basePerPart: 80,
    perCm2: 0.35,
    lotCharge: 1_200,
    extraDays: 4,
    allowed: ["aluminum", "steel", "stainless"],
  },
  polish: { basePerPart: 100, perCm2: 0.6, lotCharge: 0, extraDays: 1, allowed: "all" },
};

const STOCK_ALLOWANCE_MM = 3; // per side, face-off + clamping
const STOCK_WASTE = 0.1; // saw kerf, offcuts
const COMPLEXITY_TIME: Record<Complexity, number> = { simple: 1, moderate: 1.3, complex: 1.7 };
const COMPLEXITY_PROGRAMMING: Record<Complexity, number> = { simple: 1, moderate: 2, complex: 3.5 };
const TOLERANCE_FINISH_TIME: Record<ToleranceClass, number> = {
  standard: 1,
  precision: 1.4,
  "high-precision": 2.2,
};
const INSPECTION_PER_PART: Record<ToleranceClass, number> = {
  standard: 15,
  precision: 40,
  "high-precision": 120, // CMM
};
const FIRST_ARTICLE_INSPECTION = 1_500; // high-precision only
const PROGRAMMING_BASE = 1_500;
const SETUP_MIN_PER_SETUP = 40;
const LOAD_UNLOAD_MIN_PER_SETUP = 2;
const THREAD_MIN_PER_HOLE = 0.6;
const DEBURR_HANDLING_PER_PART = 25;
const MARGIN = 0.25;
const MACHINE_HOURS_PER_DAY = 16; // two shifts
const PRICE_BREAK_QUANTITIES = [1, 5, 10, 25, 50, 100, 500];
/** fallback fill ratios when no CAD geometry is supplied */
const EST_VOLUME_FILL = 0.4;
const EST_AREA_FACTOR = 1.5;

export function computeQuote(input: QuoteInput): QuoteResult {
  const core = computeCore(input);
  const priceBreaks = PRICE_BREAK_QUANTITIES.map((q) => ({
    quantity: q,
    unitPrice: round(computeCore({ ...input, quantity: q }).unitPrice),
  }));
  return { ...core, priceBreaks };
}

function computeCore(input: QuoteInput): Omit<QuoteResult, "priceBreaks"> {
  const material = MATERIALS[input.materialId];
  if (!material) throw new Error(`Unknown material: ${input.materialId}`);
  const proc = PROCESS_SPECS[input.process];
  if (!proc) throw new Error(`Unknown process: ${input.process}`);
  const finishSpec = FINISH_SPECS[input.finish];
  if (!finishSpec) throw new Error(`Unknown finish: ${input.finish}`);

  const { bboxXMm: x, bboxYMm: y, bboxZMm: z } = input;
  if (!(x > 0 && y > 0 && z > 0)) throw new Error("Bounding box dimensions must all be > 0");
  if (!(input.quantity > 0) || !Number.isInteger(input.quantity)) throw new Error("quantity must be a positive integer");
  if (input.threadedHoles < 0) throw new Error("threadedHoles must be >= 0");
  if (finishSpec.allowed !== "all" && !finishSpec.allowed.includes(material.group)) {
    throw new Error(`Finish "${input.finish}" is not available for ${material.name}`);
  }

  // --- envelope check ---
  if (input.process === "turning") {
    const dia = Math.max(x, y);
    const [maxDia, , maxLen] = proc.maxEnvelopeMm;
    if (dia > maxDia || z > maxLen) {
      throw new Error(`Part exceeds turning envelope (max Ø${maxDia} × ${maxLen} mm)`);
    }
  } else {
    const sorted = [x, y, z].sort((a, b) => b - a);
    const env = [...proc.maxEnvelopeMm].sort((a, b) => b - a);
    if (sorted.some((d, i) => d > env[i])) {
      throw new Error(`Part exceeds ${proc.label} envelope (max ${proc.maxEnvelopeMm.join(" × ")} mm)`);
    }
  }

  // --- geometry (real from CAD, or estimated from the bounding box) ---
  const bboxVolumeCm3 =
    input.process === "turning"
      ? (Math.PI / 4) * Math.max(x, y) ** 2 * z / 1000
      : (x * y * z) / 1000;
  const bboxAreaCm2 = (2 * (x * y + y * z + x * z)) / 100;
  const geometryEstimated = !(input.partVolumeCm3 && input.surfaceAreaCm2);
  const partVolumeCm3 = input.partVolumeCm3 || bboxVolumeCm3 * EST_VOLUME_FILL;
  const surfaceAreaCm2 = input.surfaceAreaCm2 || bboxAreaCm2 * EST_AREA_FACTOR;
  if (partVolumeCm3 <= 0 || surfaceAreaCm2 <= 0) throw new Error("Part volume and surface area must be > 0");
  if (partVolumeCm3 > (x * y * z) / 1000 * 1.001) {
    throw new Error("Part volume is larger than its bounding box — check units (mm / cm³)");
  }

  // --- stock ---
  const a = STOCK_ALLOWANCE_MM * 2;
  let stockVolumeCm3: number;
  let stockDescription: string;
  if (input.process === "turning") {
    const dia = Math.max(x, y) + a;
    const len = z + a;
    stockVolumeCm3 = ((Math.PI / 4) * dia ** 2 * len) / 1000;
    stockDescription = `Round bar Ø${fmt(dia)} × ${fmt(len)} mm`;
  } else {
    stockVolumeCm3 = ((x + a) * (y + a) * (z + a)) / 1000;
    stockDescription = `Block ${fmt(x + a)} × ${fmt(y + a)} × ${fmt(z + a)} mm`;
  }
  const stockMassKg = (stockVolumeCm3 * material.density) / 1000;
  const stockCostPerPart = stockMassKg * material.pricePerKg * (1 + STOCK_WASTE);
  const removedCm3 = Math.max(0, stockVolumeCm3 - partVolumeCm3);

  // --- machining time per part (min) ---
  const setups = proc.setups[input.complexity];
  const roughMin = removedCm3 / (material.roughingMrrCm3PerMin * proc.mrrFactor);
  const finishMin = (surfaceAreaCm2 / material.finishingCm2PerMin) * TOLERANCE_FINISH_TIME[input.tolerance];
  const learning = Math.max(0.75, 1 - 0.06 * Math.log10(input.quantity));
  const cuttingMin = (roughMin + finishMin) * COMPLEXITY_TIME[input.complexity] * proc.timeFactor * learning;
  const machiningMin =
    cuttingMin + input.threadedHoles * THREAD_MIN_PER_HOLE + setups * LOAD_UNLOAD_MIN_PER_SETUP;
  const machineCostPerPart = (machiningMin / 60) * proc.ratePerHour;

  // --- per-part adders ---
  const finishPerPart = finishSpec.basePerPart + finishSpec.perCm2 * surfaceAreaCm2;
  const inspectionPerPart = INSPECTION_PER_PART[input.tolerance];
  const handlingPerPart = DEBURR_HANDLING_PER_PART;

  // --- one-time (non-recurring) costs, spread over the batch ---
  const programmingCost =
    PROGRAMMING_BASE * COMPLEXITY_PROGRAMMING[input.complexity] * proc.programmingFactor;
  const setupCostMachine = ((setups * SETUP_MIN_PER_SETUP) / 60) * proc.ratePerHour;
  const finishLot = finishSpec.lotCharge;
  const fai = input.tolerance === "high-precision" ? FIRST_ARTICLE_INSPECTION : 0;
  const setupCost = programmingCost + setupCostMachine + finishLot + fai;

  const q = input.quantity;
  const perPartCost =
    stockCostPerPart + machineCostPerPart + finishPerPart + inspectionPerPart + handlingPerPart;
  const preMarginTotal = perPartCost * q + setupCost;
  const marginAmount = preMarginTotal * MARGIN;
  const grandTotal = preMarginTotal + marginAmount;
  const unitPrice = grandTotal / q;

  const breakdown: QuoteLine[] = [
    {
      label: "Stock material",
      amount: round(stockCostPerPart * q),
      detail: `${material.name} · ${stockDescription} · ${fmt(stockMassKg, 2)} kg/part`,
    },
    {
      label: "Machining time",
      amount: round(machineCostPerPart * q),
      detail: `${fmt(machiningMin, 1)} min/part · ${proc.label} @ ฿${proc.ratePerHour}/hr · ${fmt(removedCm3, 0)} cm³ removed`,
    },
  ];
  if (finishPerPart > 0) {
    breakdown.push({ label: "Surface finish", amount: round(finishPerPart * q), detail: input.finish });
  }
  breakdown.push(
    {
      label: "Inspection",
      amount: round(inspectionPerPart * q),
      detail: `${input.tolerance} tolerance`,
    },
    { label: "Deburr & handling", amount: round(handlingPerPart * q) },
    {
      label: "Setup & CAM programming (one-time)",
      amount: round(setupCost),
      detail:
        `${setups} setup${setups > 1 ? "s" : ""} · programming ฿${fmt(programmingCost, 0)}` +
        (finishLot ? ` · finish lot ฿${finishLot}` : "") +
        (fai ? ` · first-article inspection ฿${fai}` : ""),
    },
    {
      label: "Shop margin",
      amount: round(marginAmount),
      detail: `${Math.round(MARGIN * 100)}% on all of the above`,
    },
  );

  const machineHours = (machiningMin * q) / 60 + (setups * SETUP_MIN_PER_SETUP) / 60;
  const estimatedLeadTimeDays =
    proc.baseLeadDays +
    finishSpec.extraDays +
    (input.tolerance === "high-precision" ? 1 : 0) +
    Math.ceil(machineHours / MACHINE_HOURS_PER_DAY);

  return {
    unitPrice: round(unitPrice),
    quantity: q,
    setupCost: round(setupCost),
    grandTotal: round(grandTotal),
    currency: "THB",
    machiningMinPerPart: round(machiningMin),
    partMassG: round(partVolumeCm3 * material.density),
    stockDescription,
    geometryEstimated,
    estimatedLeadTimeDays,
    breakdown,
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function fmt(n: number, digits = 0): string {
  return n.toFixed(digits);
}
