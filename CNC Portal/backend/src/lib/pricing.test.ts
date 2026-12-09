import { describe, expect, it } from "vitest";
import { computeQuote, type QuoteInput } from "./pricing.js";

const BASE: QuoteInput = {
  partName: "Test Bracket",
  materialId: "al6061",
  process: "milling-3axis",
  bboxXMm: 80,
  bboxYMm: 50,
  bboxZMm: 20,
  partVolumeCm3: 30,
  surfaceAreaCm2: 150,
  complexity: "moderate",
  tolerance: "standard",
  finish: "as-machined",
  threadedHoles: 4,
  quantity: 10,
};

const line = (r: ReturnType<typeof computeQuote>, label: string) =>
  r.breakdown.find((l) => l.label === label)?.amount ?? 0;

describe("computeQuote (CNC)", () => {
  it("computes a positive, internally-consistent quote", () => {
    const r = computeQuote(BASE);
    expect(r.unitPrice).toBeGreaterThan(0);
    expect(r.quantity).toBe(10);
    const sum = r.breakdown.reduce((s, l) => s + l.amount, 0);
    expect(sum).toBeCloseTo(r.grandTotal, 0);
    expect(r.unitPrice * r.quantity).toBeCloseTo(r.grandTotal, 0);
  });

  it("is a known-value regression check (fails loudly if the formula changes)", () => {
    const r = computeQuote(BASE);
    expect(r.stockDescription).toBe("Block 86 × 56 × 26 mm");
    expect(r.partMassG).toBeCloseTo(81, 1);
    expect(r.machiningMinPerPart).toBeCloseTo(18.39, 1);
    expect(r.setupCost).toBeCloseTo(5400, 0);
    expect(r.unitPrice).toBeCloseTo(1259.09, 1);
  });

  it("setup is one-time, so unit price falls as quantity rises", () => {
    const one = computeQuote({ ...BASE, quantity: 1 });
    const hundred = computeQuote({ ...BASE, quantity: 100 });
    expect(hundred.unitPrice).toBeLessThan(one.unitPrice);
    expect(hundred.setupCost).toBe(one.setupCost);
    const breaks = one.priceBreaks.map((b) => b.unitPrice);
    for (let i = 1; i < breaks.length; i++) expect(breaks[i]).toBeLessThanOrEqual(breaks[i - 1]);
  });

  it("price breaks agree with a direct quote at that quantity", () => {
    const r = computeQuote(BASE);
    const at50 = r.priceBreaks.find((b) => b.quantity === 50)!;
    expect(at50.unitPrice).toBeCloseTo(computeQuote({ ...BASE, quantity: 50 }).unitPrice, 2);
  });

  it("harder materials take longer to machine", () => {
    const al = computeQuote(BASE);
    const ss = computeQuote({ ...BASE, materialId: "ss304" });
    const ti = computeQuote({ ...BASE, materialId: "ti6al4v" });
    expect(ss.machiningMinPerPart).toBeGreaterThan(al.machiningMinPerPart);
    expect(ti.machiningMinPerPart).toBeGreaterThan(ss.machiningMinPerPart);
  });

  it("tighter tolerance and higher complexity cost more", () => {
    const std = computeQuote(BASE);
    expect(computeQuote({ ...BASE, tolerance: "precision" }).unitPrice).toBeGreaterThan(std.unitPrice);
    expect(computeQuote({ ...BASE, tolerance: "high-precision" }).unitPrice).toBeGreaterThan(
      computeQuote({ ...BASE, tolerance: "precision" }).unitPrice,
    );
    expect(computeQuote({ ...BASE, complexity: "complex" }).unitPrice).toBeGreaterThan(std.unitPrice);
    expect(computeQuote({ ...BASE, complexity: "simple" }).unitPrice).toBeLessThan(std.unitPrice);
  });

  it("turning uses round bar stock", () => {
    const r = computeQuote({ ...BASE, process: "turning", bboxXMm: 30, bboxYMm: 30, bboxZMm: 60, partVolumeCm3: 25 });
    expect(r.stockDescription).toBe("Round bar Ø36 × 66 mm");
  });

  it("estimates geometry from the bounding box when no CAD numbers are given", () => {
    const r = computeQuote({ ...BASE, partVolumeCm3: null, surfaceAreaCm2: null });
    expect(r.geometryEstimated).toBe(true);
    expect(r.partMassG).toBeCloseTo(80 * 50 * 20 / 1000 * 0.4 * 2.7, 1);
    expect(computeQuote(BASE).geometryEstimated).toBe(false);
  });

  it("finishes add a per-part line and a lot charge, and extend lead time", () => {
    const plain = computeQuote(BASE);
    const anod = computeQuote({ ...BASE, finish: "anodize-black" });
    expect(line(anod, "Surface finish")).toBeGreaterThan(0);
    expect(anod.setupCost).toBeGreaterThan(plain.setupCost);
    expect(anod.estimatedLeadTimeDays).toBeGreaterThan(plain.estimatedLeadTimeDays);
  });

  it("rejects finishes that don't suit the material", () => {
    expect(() => computeQuote({ ...BASE, materialId: "ss304", finish: "anodize-clear" })).toThrow(/not available/);
    expect(() => computeQuote({ ...BASE, materialId: "pom", finish: "bead-blast" })).toThrow(/not available/);
    expect(() => computeQuote({ ...BASE, materialId: "s45c", finish: "black-oxide" })).not.toThrow();
  });

  it("rejects parts that exceed the machine envelope", () => {
    expect(() => computeQuote({ ...BASE, process: "milling-5axis", bboxXMm: 700 })).toThrow(/envelope/);
    expect(() => computeQuote({ ...BASE, process: "turning", bboxXMm: 350, bboxYMm: 350 })).toThrow(/envelope/);
    // orientation doesn't matter for milling: 500 x 800 fits an 800 x 500 table
    expect(() =>
      computeQuote({ ...BASE, bboxXMm: 500, bboxYMm: 790, partVolumeCm3: 500, surfaceAreaCm2: 2000 }),
    ).not.toThrow();
  });

  it.each([
    ["zero bbox", { bboxXMm: 0 }],
    ["zero quantity", { quantity: 0 }],
    ["fractional quantity", { quantity: 2.5 }],
    ["negative holes", { threadedHoles: -1 }],
    ["volume bigger than bbox", { partVolumeCm3: 500 }],
  ] as const)("rejects invalid input: %s", (_label, overrides) => {
    expect(() => computeQuote({ ...BASE, ...overrides })).toThrow();
  });

  it("rejects an unknown material", () => {
    expect(() => computeQuote({ ...BASE, materialId: "unobtainium" as never })).toThrow();
  });
});
