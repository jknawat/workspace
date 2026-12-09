import { Router, type Response } from "express";
import multer from "multer";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../lib/prisma.js";
import { MATERIALS } from "../data/materials.js";
import { FINISHES, PROCESSES, TOLERANCES } from "../lib/pricing.js";
import { requireAuth, requireAdmin } from "../middleware/requireAuth.js";
import type { Job, Part, PartFile, PartRevision, QualityNote } from "../generated/prisma/client.js";

/**
 * Internal parts library (admin only): parts, their files, revisions, jobs
 * and quality notes. Mounted at /api/admin/parts.
 */
export const partsRouter = Router();
partsRouter.use(requireAuth, requireAdmin);

const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), "uploads");
const PARTS_DIR = path.join(UPLOAD_DIR, "parts");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024, files: 10 } });

// ---------- validation ----------

const enumOf = (values: readonly string[]) => z.enum(values as [string, ...string[]]);
const text = (max: number) => z.string().trim().max(max);
const isoDate = z.coerce.date();

const partFields = {
  partNo: text(60).min(1),
  name: text(120).min(1),
  project: text(80).min(1),
  materialId: enumOf(Object.keys(MATERIALS)),
  process: enumOf(PROCESSES),
  finish: enumOf(FINISHES),
  tolerance: enumOf(TOLERANCES),
  sizeXMm: z.number().positive().max(5000),
  sizeYMm: z.number().positive().max(5000),
  sizeZMm: z.number().positive().max(5000),
  massG: z.number().positive().max(1_000_000).nullish(),
  threadedHoles: z.number().int().min(0).max(1000).default(0),
  camProgram: text(120).default(""),
  fixture: text(120).default(""),
  notes: text(2000).default(""),
};

const createPartSchema = z.object({ ...partFields, revision: text(10).min(1).default("A") });
const updatePartSchema = z.object(partFields).partial();
const revisionSchema = z.object({ revision: text(10).min(1), change: text(500).min(1) });

const jobFields = {
  quantity: z.number().int().positive().max(1_000_000),
  scrap: z.number().int().min(0).max(1_000_000).default(0),
  machine: text(80).default(""),
  operator: text(80).default(""),
  setupHours: z.number().min(0).max(1000).default(0),
  cycleMinPerPart: z.number().min(0).max(10_000).default(0),
  setupCost: z.number().min(0).max(100_000_000).default(0),
  perPartCost: z.number().min(0).max(100_000_000).default(0),
  note: text(1000).default(""),
};
const createJobSchema = z.object({ ...jobFields, startDate: isoDate.optional() });
const updateJobSchema = z
  .object({ ...jobFields, startDate: isoDate, finishDate: isoDate.nullable() })
  .partial();

const noteSchema = z.object({
  severity: z.enum(["info", "issue", "critical"]),
  text: text(2000).min(1),
  jobNo: text(20).nullish(),
});

function bad(res: Response, error: z.ZodError | string) {
  return res.status(400).json({ error: typeof error === "string" ? error : z.prettifyError(error) });
}

// ---------- DTO ----------

type FullPart = Part & {
  files: PartFile[];
  revisions: PartRevision[];
  jobs: Job[];
  qualityNotes: QualityNote[];
};

const FULL = {
  files: { orderBy: { uploadedAt: "desc" } },
  revisions: { orderBy: { date: "asc" } },
  jobs: { orderBy: { startDate: "asc" } },
  qualityNotes: { orderBy: { date: "asc" } },
} as const;

function toPartDTO(p: FullPart) {
  return {
    id: p.id,
    partNo: p.partNo,
    revision: p.revision,
    name: p.name,
    project: p.project,
    materialId: p.materialId,
    process: p.process,
    finish: p.finish,
    tolerance: p.tolerance,
    sizeMm: [p.sizeXMm, p.sizeYMm, p.sizeZMm],
    massG: p.massG,
    threadedHoles: p.threadedHoles,
    camProgram: p.camProgram,
    fixture: p.fixture,
    notes: p.notes,
    files: p.files.map((f) => ({
      id: f.id,
      name: f.filename,
      kind: f.kind,
      revision: f.revision,
      sizeKb: Math.max(1, Math.round(f.sizeBytes / 1024)),
      uploaded: f.uploadedAt.toISOString(),
    })),
    revisions: p.revisions.map((r) => ({ revision: r.revision, date: r.date.toISOString(), change: r.change })),
    runs: p.jobs.map((j) => ({
      id: j.id,
      jobNo: j.jobNo,
      revision: j.revision,
      startDate: j.startDate.toISOString(),
      finishDate: j.finishDate?.toISOString() ?? null,
      quantity: j.quantity,
      scrap: j.scrap,
      machine: j.machine,
      operator: j.operator,
      setupHours: j.setupHours,
      cycleMinPerPart: j.cycleMinPerPart,
      setupCost: j.setupCost,
      perPartCost: j.perPartCost,
      note: j.note,
    })),
    qualityNotes: p.qualityNotes.map((n) => ({
      id: n.id,
      date: n.date.toISOString(),
      severity: n.severity,
      text: n.text,
      jobNo: n.jobNo ?? undefined,
      resolved: n.resolved,
    })),
  };
}

async function loadPart(id: string) {
  return prisma.part.findUnique({ where: { id }, include: FULL });
}

async function sendPart(res: Response, id: string, status = 200) {
  const part = await loadPart(id);
  if (!part) return res.status(404).json({ error: "Part not found" });
  return res.status(status).json({ part: toPartDTO(part) });
}

// ---------- files ----------

function fileKind(name: string) {
  const ext = path.extname(name).toLowerCase();
  if (ext === ".step" || ext === ".stp") return "STEP";
  if (ext === ".stl") return "STL";
  if (ext === ".pdf") return "PDF";
  return "OTHER";
}

async function storeFiles(partId: string, revision: string, files: Express.Multer.File[]) {
  if (files.length === 0) return;
  const dir = path.join(PARTS_DIR, partId);
  await mkdir(dir, { recursive: true });
  for (const f of files) {
    // multer decodes the filename as latin1; restore UTF-8 (Thai names etc.)
    const original = Buffer.from(f.originalname, "latin1").toString("utf8");
    const storedName = `${randomUUID()}${path.extname(original).toLowerCase()}`;
    await writeFile(path.join(dir, storedName), f.buffer);
    await prisma.partFile.create({
      data: {
        partId,
        filename: original,
        kind: fileKind(original),
        revision,
        sizeBytes: f.size,
        storedPath: path.join("parts", partId, storedName),
      },
    });
  }
}

// ---------- job numbers ----------

async function nextJobNo(date: Date) {
  const prefix = `J-${String(date.getFullYear()).slice(2)}-`;
  const last = await prisma.job.findFirst({
    where: { jobNo: { startsWith: prefix } },
    orderBy: { jobNo: "desc" },
    select: { jobNo: true },
  });
  const n = last ? Number(last.jobNo.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

// ---------- routes: parts ----------

partsRouter.get("/", async (_req, res) => {
  const parts = await prisma.part.findMany({ include: FULL, orderBy: { partNo: "asc" } });
  res.json({ parts: parts.map(toPartDTO) });
});

partsRouter.get("/:id", async (req, res) => {
  await sendPart(res, req.params.id);
});

/** multipart: field "data" = JSON part fields, field "files" = 0..10 files. */
partsRouter.post("/", upload.array("files", 10), async (req, res) => {
  let raw: unknown;
  try {
    raw = JSON.parse(req.body?.data ?? "");
  } catch {
    return bad(res, "Expected multipart field 'data' with the part as JSON");
  }
  const parsed = createPartSchema.safeParse(raw);
  if (!parsed.success) return bad(res, parsed.error);
  const { revision, ...fields } = parsed.data;

  if (await prisma.part.findUnique({ where: { partNo: fields.partNo } })) {
    return res.status(409).json({ error: `Part number ${fields.partNo} already exists` });
  }

  const part = await prisma.part.create({
    data: { ...fields, revision, revisions: { create: { revision, change: "First release" } } },
  });
  await storeFiles(part.id, revision, (req.files as Express.Multer.File[]) ?? []);
  await sendPart(res, part.id, 201);
});

partsRouter.patch("/:id", async (req, res) => {
  const parsed = updatePartSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const existing = await prisma.part.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Part not found" });
  if (parsed.data.partNo && parsed.data.partNo !== existing.partNo) {
    if (await prisma.part.findUnique({ where: { partNo: parsed.data.partNo } })) {
      return res.status(409).json({ error: `Part number ${parsed.data.partNo} already exists` });
    }
  }
  await prisma.part.update({ where: { id: existing.id }, data: parsed.data });
  await sendPart(res, existing.id);
});

partsRouter.delete("/:id", async (req, res) => {
  const existing = await prisma.part.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Part not found" });
  await prisma.part.delete({ where: { id: existing.id } });
  await rm(path.join(PARTS_DIR, existing.id), { recursive: true, force: true });
  res.status(204).end();
});

partsRouter.post("/:id/revisions", async (req, res) => {
  const parsed = revisionSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const part = await prisma.part.findUnique({ where: { id: req.params.id } });
  if (!part) return res.status(404).json({ error: "Part not found" });
  const dup = await prisma.partRevision.findUnique({
    where: { partId_revision: { partId: part.id, revision: parsed.data.revision } },
  });
  if (dup) return res.status(409).json({ error: `Revision ${parsed.data.revision} already exists` });

  await prisma.$transaction([
    prisma.partRevision.create({ data: { partId: part.id, ...parsed.data } }),
    prisma.part.update({ where: { id: part.id }, data: { revision: parsed.data.revision } }),
  ]);
  await sendPart(res, part.id, 201);
});

// ---------- routes: files ----------

partsRouter.post("/:id/files", upload.array("files", 10), async (req, res) => {
  const part = await prisma.part.findUnique({ where: { id: String(req.params.id) } });
  if (!part) return res.status(404).json({ error: "Part not found" });
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (files.length === 0) return bad(res, "No files uploaded (multipart field 'files')");
  const revision = typeof req.body?.revision === "string" && req.body.revision ? req.body.revision : part.revision;
  await storeFiles(part.id, revision, files);
  await sendPart(res, part.id, 201);
});

partsRouter.get("/:id/files/:fileId", async (req, res) => {
  const file = await prisma.partFile.findFirst({ where: { id: req.params.fileId, partId: req.params.id } });
  if (!file) return res.status(404).json({ error: "File not found" });
  res.download(path.join(UPLOAD_DIR, file.storedPath), file.filename, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: "File missing on disk" });
  });
});

partsRouter.delete("/:id/files/:fileId", async (req, res) => {
  const file = await prisma.partFile.findFirst({ where: { id: req.params.fileId, partId: req.params.id } });
  if (!file) return res.status(404).json({ error: "File not found" });
  await prisma.partFile.delete({ where: { id: file.id } });
  await rm(path.join(UPLOAD_DIR, file.storedPath), { force: true });
  await sendPart(res, req.params.id);
});

// ---------- routes: jobs ----------

partsRouter.post("/:id/jobs", async (req, res) => {
  const parsed = createJobSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const part = await prisma.part.findUnique({ where: { id: req.params.id } });
  if (!part) return res.status(404).json({ error: "Part not found" });
  const startDate = parsed.data.startDate ?? new Date();

  // Two requests racing for the same number hit the unique index; retry once.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await prisma.job.create({
        data: {
          ...parsed.data,
          startDate,
          partId: part.id,
          revision: part.revision,
          jobNo: await nextJobNo(startDate),
        },
      });
      return sendPart(res, part.id, 201);
    } catch (err) {
      if (attempt === 1) throw err;
    }
  }
});

partsRouter.patch("/:id/jobs/:jobId", async (req, res) => {
  const parsed = updateJobSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const job = await prisma.job.findFirst({ where: { id: req.params.jobId, partId: req.params.id } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  const start = parsed.data.startDate ?? job.startDate;
  if (parsed.data.finishDate && parsed.data.finishDate < start) {
    return bad(res, "Finish date is before the start date");
  }
  await prisma.job.update({ where: { id: job.id }, data: parsed.data });
  await sendPart(res, req.params.id);
});

partsRouter.delete("/:id/jobs/:jobId", async (req, res) => {
  const job = await prisma.job.findFirst({ where: { id: req.params.jobId, partId: req.params.id } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  await prisma.job.delete({ where: { id: job.id } });
  await sendPart(res, req.params.id);
});

// ---------- routes: quality notes ----------

partsRouter.post("/:id/notes", async (req, res) => {
  const parsed = noteSchema.safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const part = await prisma.part.findUnique({ where: { id: req.params.id } });
  if (!part) return res.status(404).json({ error: "Part not found" });
  await prisma.qualityNote.create({ data: { partId: part.id, ...parsed.data, jobNo: parsed.data.jobNo || null } });
  await sendPart(res, part.id, 201);
});

partsRouter.patch("/:id/notes/:noteId", async (req, res) => {
  const parsed = z.object({ resolved: z.boolean() }).safeParse(req.body);
  if (!parsed.success) return bad(res, parsed.error);
  const note = await prisma.qualityNote.findFirst({ where: { id: req.params.noteId, partId: req.params.id } });
  if (!note) return res.status(404).json({ error: "Note not found" });
  await prisma.qualityNote.update({ where: { id: note.id }, data: { resolved: parsed.data.resolved } });
  await sendPart(res, req.params.id);
});
