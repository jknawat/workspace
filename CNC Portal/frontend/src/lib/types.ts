export type MaterialId =
  | "al6061"
  | "al7075"
  | "ss304"
  | "ss316"
  | "s45c"
  | "brass"
  | "ti6al4v"
  | "pom"
  | "pa6"
  | "peek";

export type MaterialGroup = "aluminum" | "steel" | "stainless" | "copper" | "titanium" | "plastic";

export interface Material {
  id: MaterialId;
  name: string;
  group: MaterialGroup;
  density: number;
  pricePerKg: number;
  roughingMrrCm3PerMin: number;
  finishingCm2PerMin: number;
  cuttingSpeedMPerMin: number;
  chipLoadMm: number;
  notes: string;
  notesTh: string;
}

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

/** Mirrors FINISH_SPECS[].allowed in backend/src/lib/pricing.ts */
export const FINISH_ALLOWED: Record<SurfaceFinish, MaterialGroup[] | "all"> = {
  "as-machined": "all",
  "bead-blast": ["aluminum", "steel", "stainless", "copper", "titanium"],
  "anodize-clear": ["aluminum"],
  "anodize-black": ["aluminum"],
  "black-oxide": ["steel"],
  "powder-coat": ["aluminum", "steel", "stainless"],
  polish: "all",
};

export function finishAllowed(finish: SurfaceFinish, group: MaterialGroup | undefined): boolean {
  const allowed = FINISH_ALLOWED[finish];
  return allowed === "all" || (group !== undefined && allowed.includes(group));
}

export interface QuoteInput {
  partName: string;
  materialId: MaterialId;
  process: Process;
  bboxXMm: number;
  bboxYMm: number;
  bboxZMm: number;
  partVolumeCm3: number | null;
  surfaceAreaCm2: number | null;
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

export type OrderStatus =
  | "quote_requested"
  | "quote_sent"
  | "programming"
  | "machining"
  | "quality_check"
  | "shipped"
  | "delivered";

export type PaymentStatus = "unpaid" | "paid";

export interface CadFileSummary {
  filename: string;
  volumeCm3: number;
  surfaceAreaCm2: number;
  bboxXMm: number;
  bboxYMm: number;
  bboxZMm: number;
  triangleCount: number;
  estimatedWallThicknessMm: number | null;
}

export interface Order {
  id: string;
  userId: string;
  input: QuoteInput;
  result: QuoteResult;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  stripePaymentIntentId: string | null;
  cadFile: CadFileSummary | null;
  createdAt: string;
  updatedAt: string;
  /** present only on admin endpoints */
  customer?: { email: string; companyName: string };
}

export type UserRole = "customer" | "admin";

export interface User {
  id: string;
  email: string;
  companyName: string;
  role: UserRole;
  createdAt: string;
}

export interface Customer {
  id: string;
  email: string;
  companyName: string;
  createdAt: string;
  orderCount: number;
  totalValue: number;
}

export interface AdminStats {
  orderCount: number;
  customerCount: number;
  revenue: number;
  pipelineValue: number;
  activeProduction: number;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  quote_requested: "Quote requested",
  quote_sent: "Quote sent",
  programming: "CAM programming",
  machining: "Machining",
  quality_check: "Quality check",
  shipped: "Shipped",
  delivered: "Delivered",
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "quote_requested",
  "quote_sent",
  "programming",
  "machining",
  "quality_check",
  "shipped",
  "delivered",
];
