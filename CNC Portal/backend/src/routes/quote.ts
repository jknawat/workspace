import { Router } from "express";
import { computeQuote, type QuoteInput } from "../lib/pricing.js";
import { specSchema } from "../lib/spec-schema.js";

export const quoteRouter = Router();

quoteRouter.post("/", (req, res) => {
  const parsed = specSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid quote input", details: parsed.error.flatten() });
  }
  try {
    const result = computeQuote(parsed.data as QuoteInput);
    res.json({ input: parsed.data, result });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to compute quote" });
  }
});
