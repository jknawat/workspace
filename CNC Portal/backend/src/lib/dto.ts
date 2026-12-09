import type { CadFile, Order } from "../generated/prisma/client.js";
import type { PriceBreak, QuoteInput, QuoteLine, QuoteResult } from "./pricing.js";

/** Flat Prisma Order columns for a computed quote (shared by the orders route and the seed). */
export function orderColumns(input: QuoteInput, result: QuoteResult) {
  return {
    partName: input.partName,
    materialId: input.materialId,
    process: input.process,
    bboxXMm: input.bboxXMm,
    bboxYMm: input.bboxYMm,
    bboxZMm: input.bboxZMm,
    partVolumeCm3: input.partVolumeCm3 ?? null,
    surfaceAreaCm2: input.surfaceAreaCm2 ?? null,
    complexity: input.complexity,
    tolerance: input.tolerance,
    finish: input.finish,
    threadedHoles: input.threadedHoles,
    quantity: input.quantity,
    unitPrice: result.unitPrice,
    setupCost: result.setupCost,
    grandTotal: result.grandTotal,
    currency: result.currency,
    machiningMinPerPart: result.machiningMinPerPart,
    partMassG: result.partMassG,
    stockDescription: result.stockDescription,
    geometryEstimated: result.geometryEstimated,
    estimatedLeadTimeDays: result.estimatedLeadTimeDays,
    breakdownJson: JSON.stringify(result.breakdown),
    priceBreaksJson: JSON.stringify(result.priceBreaks),
  };
}

type OrderRow = Order & { cadFile?: CadFile | null };

/**
 * The DB stores an order as flat columns (+ JSON blobs). The API and
 * frontend work with the nested { input, result } shape from the pricing
 * engine — this reassembles that shape from a Prisma Order row.
 */
export function toOrderDTO(order: OrderRow) {
  const breakdown: QuoteLine[] = JSON.parse(order.breakdownJson);
  const priceBreaks: PriceBreak[] = JSON.parse(order.priceBreaksJson);
  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    stripePaymentIntentId: order.stripePaymentIntentId,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    cadFile: order.cadFile ?? null,
    input: {
      partName: order.partName,
      materialId: order.materialId,
      process: order.process,
      bboxXMm: order.bboxXMm,
      bboxYMm: order.bboxYMm,
      bboxZMm: order.bboxZMm,
      partVolumeCm3: order.partVolumeCm3,
      surfaceAreaCm2: order.surfaceAreaCm2,
      complexity: order.complexity,
      tolerance: order.tolerance,
      finish: order.finish,
      threadedHoles: order.threadedHoles,
      quantity: order.quantity,
    },
    result: {
      unitPrice: order.unitPrice,
      quantity: order.quantity,
      setupCost: order.setupCost,
      grandTotal: order.grandTotal,
      currency: order.currency,
      machiningMinPerPart: order.machiningMinPerPart,
      partMassG: order.partMassG,
      stockDescription: order.stockDescription,
      geometryEstimated: order.geometryEstimated,
      estimatedLeadTimeDays: order.estimatedLeadTimeDays,
      breakdown,
      priceBreaks,
    },
  };
}
