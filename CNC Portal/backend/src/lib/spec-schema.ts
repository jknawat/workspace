import { z } from "zod";
import { MATERIALS } from "../data/materials.js";
import { COMPLEXITIES, FINISHES, PROCESSES, TOLERANCES } from "./pricing.js";

/** Part spec accepted by POST /api/quote and POST /api/orders. */
export const specSchema = z.object({
  partName: z.string().max(120).default(""),
  materialId: z.enum(Object.keys(MATERIALS) as [string, ...string[]]),
  process: z.enum(PROCESSES as [string, ...string[]]),
  bboxXMm: z.number().positive().max(2000),
  bboxYMm: z.number().positive().max(2000),
  bboxZMm: z.number().positive().max(2000),
  partVolumeCm3: z.number().positive().max(1_000_000).nullish(),
  surfaceAreaCm2: z.number().positive().max(1_000_000).nullish(),
  complexity: z.enum(COMPLEXITIES as [string, ...string[]]),
  tolerance: z.enum(TOLERANCES as [string, ...string[]]),
  finish: z.enum(FINISHES as [string, ...string[]]),
  threadedHoles: z.number().int().min(0).max(500).default(0),
  quantity: z.number().int().positive().max(100_000),
});

export const orderSpecSchema = specSchema.extend({ partName: z.string().min(1).max(120) });
