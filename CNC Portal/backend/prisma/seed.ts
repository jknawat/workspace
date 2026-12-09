import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";
import { computeQuote, type QuoteInput } from "../src/lib/pricing.js";
import { orderColumns } from "../src/lib/dto.js";
import { seedParts } from "./seed-parts.js";

async function seedUsersAndOrders() {
  const existing = await prisma.user.findFirst();
  if (existing) {
    console.log("Database already seeded, skipping.");
    return;
  }

  const demoCustomer = await prisma.user.create({
    data: {
      email: "demo@cncportal.com",
      passwordHash: bcrypt.hashSync("demo1234", 8),
      companyName: "Acme Prototyping Co.",
      role: "customer",
      createdAt: new Date(2026, 5, 1),
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@cncportal.com",
      passwordHash: bcrypt.hashSync("admin1234", 8),
      companyName: "CNC Portal Ops",
      role: "admin",
      createdAt: new Date(2026, 5, 1),
    },
  });

  const seedOrders: Array<{ status: string; paymentStatus: string; input: QuoteInput }> = [
    {
      status: "machining",
      paymentStatus: "paid",
      input: {
        partName: "Gimbal Motor Mount Rev B", materialId: "al7075", process: "milling-3axis",
        bboxXMm: 60, bboxYMm: 45, bboxZMm: 18, partVolumeCm3: 14.2, surfaceAreaCm2: 98,
        complexity: "moderate", tolerance: "precision", finish: "anodize-black", threadedHoles: 6, quantity: 50,
      },
    },
    {
      status: "shipped",
      paymentStatus: "paid",
      input: {
        partName: "Arm Clamp Bushing", materialId: "brass", process: "turning",
        bboxXMm: 22, bboxYMm: 22, bboxZMm: 30, partVolumeCm3: 6.8, surfaceAreaCm2: 41,
        complexity: "simple", tolerance: "standard", finish: "as-machined", threadedHoles: 0, quantity: 200,
      },
    },
    {
      status: "quality_check",
      paymentStatus: "unpaid",
      input: {
        partName: "Camera Housing", materialId: "al6061", process: "milling-5axis",
        bboxXMm: 85, bboxYMm: 70, bboxZMm: 55, partVolumeCm3: 48, surfaceAreaCm2: 410,
        complexity: "complex", tolerance: "high-precision", finish: "anodize-clear", threadedHoles: 8, quantity: 20,
      },
    },
    {
      status: "delivered",
      paymentStatus: "paid",
      input: {
        partName: "Landing Gear Spacer", materialId: "pom", process: "milling-3axis",
        bboxXMm: 40, bboxYMm: 40, bboxZMm: 12, partVolumeCm3: null, surfaceAreaCm2: null,
        complexity: "simple", tolerance: "standard", finish: "as-machined", threadedHoles: 2, quantity: 100,
      },
    },
  ];

  for (const [i, s] of seedOrders.entries()) {
    const result = computeQuote(s.input);
    const createdDaysAgo = (seedOrders.length - i) * 6;
    const createdAt = new Date(Date.now() - createdDaysAgo * 86400000);

    await prisma.order.create({
      data: {
        userId: demoCustomer.id,
        ...orderColumns(s.input, result),
        status: s.status,
        paymentStatus: s.paymentStatus,
        createdAt,
        updatedAt: createdAt,
      },
    });
  }

  console.log("Seeded: demo customer, demo admin, and 4 sample orders.");
}

async function main() {
  await seedUsersAndOrders();
  await seedParts();
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
