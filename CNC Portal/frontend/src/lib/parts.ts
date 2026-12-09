// Internal parts library: every part the shop has made, with its spec, files,
// production history and quality notes. Mirrors toPartDTO in
// backend/src/routes/parts.ts.

import type { MaterialId, Process, SurfaceFinish, ToleranceClass } from "./types";

export type FileKind = "STEP" | "STL" | "PDF" | "OTHER";

export interface PartFile {
  id: string;
  name: string;
  kind: FileKind;
  revision: string;
  sizeKb: number;
  uploaded: string; // ISO date
}

export interface PartRevision {
  revision: string;
  date: string;
  change: string;
}

export interface ProductionRun {
  id: string;
  jobNo: string;
  revision: string;
  startDate: string;
  finishDate: string | null; // null = still running
  quantity: number;
  scrap: number;
  machine: string;
  operator: string;
  setupHours: number;
  cycleMinPerPart: number; // actual
  setupCost: number; // one-time: CAM + fixturing + setup labour, THB
  perPartCost: number; // material + machine time + finish, THB
  note: string;
}

export type QualitySeverity = "info" | "issue" | "critical";

export interface QualityNote {
  id: string;
  date: string;
  severity: QualitySeverity;
  text: string;
  jobNo?: string;
  resolved: boolean;
}

export interface PartRecord {
  id: string;
  partNo: string;
  revision: string;
  name: string;
  project: string;
  materialId: MaterialId;
  process: Process;
  finish: SurfaceFinish;
  tolerance: ToleranceClass;
  sizeMm: [number, number, number];
  massG: number | null;
  threadedHoles: number;
  camProgram: string; // program name on the shop server
  fixture: string;
  notes: string;
  files: PartFile[];
  revisions: PartRevision[];
  runs: ProductionRun[]; // oldest first
  qualityNotes: QualityNote[];
}

export const MATERIAL_LABEL: Record<MaterialId, string> = {
  al6061: "Al 6061-T6",
  al7075: "Al 7075-T6",
  ss304: "SUS 304",
  ss316: "SUS 316",
  s45c: "S45C",
  brass: "Brass C3604",
  ti6al4v: "Ti-6Al-4V",
  pom: "POM",
  pa6: "PA6 Nylon",
  peek: "PEEK",
};

export const PROCESS_LABEL: Record<Process, string> = {
  "milling-3axis": "3-axis milling",
  "milling-5axis": "5-axis milling",
  turning: "Turning",
};

export const FINISH_LABEL: Record<SurfaceFinish, string> = {
  "as-machined": "As machined",
  "bead-blast": "Bead blast",
  "anodize-clear": "Clear anodize",
  "anodize-black": "Black anodize",
  "black-oxide": "Black oxide",
  "powder-coat": "Powder coat",
  polish: "Polish",
};

export const TOLERANCE_LABEL: Record<ToleranceClass, string> = {
  standard: "Standard ±0.1",
  precision: "Precision ±0.05",
  "high-precision": "High ±0.01",
};

/** Extra calendar days for outside finishing (anodize etc. go to a sub-contractor). */
export const FINISH_DAYS: Record<SurfaceFinish, number> = {
  "as-machined": 0,
  "bead-blast": 1,
  "anodize-clear": 4,
  "anodize-black": 4,
  "black-oxide": 3,
  "powder-coat": 4,
  polish: 1,
};

// ---------- derived values ----------

const DAY_MS = 86_400_000;

export function daysBetween(a: string, b: string): number {
  return Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / DAY_MS));
}

export function runLeadDays(run: ProductionRun): number | null {
  return run.finishDate ? daysBetween(run.startDate, run.finishDate) : null;
}

export function runUnitCost(run: ProductionRun): number {
  return run.setupCost / run.quantity + run.perPartCost;
}

export function runTotal(run: ProductionRun): number {
  return run.setupCost + run.perPartCost * run.quantity;
}

export function completedRuns(part: PartRecord): ProductionRun[] {
  return part.runs.filter((r) => r.finishDate);
}

export function lastRun(part: PartRecord): ProductionRun | undefined {
  return part.runs[part.runs.length - 1];
}

export function lastCompletedRun(part: PartRecord): ProductionRun | undefined {
  const done = completedRuns(part);
  return done[done.length - 1];
}

export function openQualityNotes(part: PartRecord): QualityNote[] {
  return part.qualityNotes.filter((n) => !n.resolved);
}

export function avgLeadDays(part: PartRecord): number | null {
  const leads = completedRuns(part).map((r) => runLeadDays(r)!);
  return leads.length ? leads.reduce((a, b) => a + b, 0) / leads.length : null;
}

export interface RemakeEstimate {
  quantity: number;
  unitCost: number;
  total: number;
  machineHours: number;
  leadDays: number;
  basedOn: ProductionRun;
  programReady: boolean;
}

/** Hours of spindle time the shop plans per working day (two shifts, ~85% utilisation). */
const MACHINE_HOURS_PER_DAY = 14;
/** Days a new job waits for a machine slot + QC + packing. */
const QUEUE_DAYS = 2;
const QC_DAYS = 1;
/** Extra setup when the revision changed since the last run (re-program + prove-out). */
const NEW_REV_SETUP_FACTOR = 1.6;

/**
 * Remake estimate from the shop's own history: the last completed run's setup
 * and per-part cost, re-spread over the new quantity. If the drawing revision
 * changed since that run, CAM has to be redone, so setup goes up.
 */
export function estimateRemake(part: PartRecord, quantity: number): RemakeEstimate | null {
  const basedOn = lastCompletedRun(part);
  if (!basedOn || quantity <= 0) return null;
  const programReady = basedOn.revision === part.revision;
  const setupCost = basedOn.setupCost * (programReady ? 1 : NEW_REV_SETUP_FACTOR);
  const setupHours = basedOn.setupHours * (programReady ? 1 : NEW_REV_SETUP_FACTOR);
  const machineHours = setupHours + (quantity * basedOn.cycleMinPerPart) / 60;
  const leadDays =
    QUEUE_DAYS + Math.ceil(machineHours / MACHINE_HOURS_PER_DAY) + FINISH_DAYS[part.finish] + QC_DAYS;
  const total = setupCost + basedOn.perPartCost * quantity;
  return {
    quantity,
    unitCost: total / quantity,
    total,
    machineHours,
    leadDays,
    basedOn,
    programReady,
  };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function timeAgo(iso: string, now = new Date()): string {
  const days = Math.round((now.getTime() - new Date(iso).getTime()) / DAY_MS);
  if (days < 1) return "today";
  if (days < 30) return `${days} d ago`;
  const months = Math.round(days / 30.4);
  if (months < 12) return `${months} mo ago`;
  const years = days / 365;
  return `${years.toFixed(1)} yr ago`;
}

/** Fields sent when creating or editing a part (POST/PATCH /api/admin/parts). */
export interface PartInput {
  partNo: string;
  revision?: string;
  name: string;
  project: string;
  materialId: MaterialId;
  process: Process;
  finish: SurfaceFinish;
  tolerance: ToleranceClass;
  sizeXMm: number;
  sizeYMm: number;
  sizeZMm: number;
  massG: number | null;
  threadedHoles: number;
  camProgram: string;
  fixture: string;
  notes: string;
}

export interface JobInput {
  quantity?: number;
  scrap?: number;
  machine?: string;
  operator?: string;
  setupHours?: number;
  cycleMinPerPart?: number;
  setupCost?: number;
  perPartCost?: number;
  note?: string;
  startDate?: string;
  finishDate?: string | null;
}
