import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type { Session } from "@/generated/prisma/client";

const billItemSchema = z.object({
  menuItemId: z.string(),
  itemNameEn: z.string(),
  itemNameTa: z.string(),
  quantity: z.number().int().positive(),
  priceAtTime: z.number().positive(),
  lineTotal: z.number().positive(),
});

const createBillSchema = z.object({
  session: z.enum(["BREAKFAST", "LUNCH", "DINNER"]),
  billType: z.enum(["PARCEL", "DINING"]).default("DINING"),
  items: z.array(billItemSchema).min(1),
  subtotal: z.number().positive(),
  cgst: z.number().min(0),
  sgst: z.number().min(0),
  total: z.number().positive(),
  cashPaid: z.number().positive(),
  changeGiven: z.number().min(0),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createBillSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Sequential bill number for today
  const lastBill = await prisma.bill.findFirst({
    where: { date: today },
    orderBy: { billNumber: "desc" },
    select: { billNumber: true },
  });
  const billNumber = (lastBill?.billNumber ?? 0) + 1;

  // Sequential token number for today's PARCEL bills
  let tokenNumber: number | null = null;
  if (parsed.data.billType === "PARCEL") {
    const lastToken = await prisma.bill.findFirst({
      where: { date: today, billType: "PARCEL" },
      orderBy: { tokenNumber: "desc" },
      select: { tokenNumber: true },
    });
    tokenNumber = (lastToken?.tokenNumber ?? 0) + 1;
  }

  const bill = await prisma.bill.create({
    data: {
      billNumber,
      session: parsed.data.session as Session,
      billType: parsed.data.billType,
      tokenNumber,
      date: today,
      cashierId: session.user.id,
      subtotal: parsed.data.subtotal,
      cgst: parsed.data.cgst,
      sgst: parsed.data.sgst,
      total: parsed.data.total,
      cashPaid: parsed.data.cashPaid,
      changeGiven: parsed.data.changeGiven,
      syncStatus: "SYNCED",
      items: {
        create: parsed.data.items.map((item) => ({
          menuItemId: item.menuItemId,
          itemNameEn: item.itemNameEn,
          itemNameTa: item.itemNameTa,
          quantity: item.quantity,
          priceAtTime: item.priceAtTime,
          lineTotal: item.lineTotal,
        })),
      },
    },
    include: { items: true, cashier: { select: { name: true, nameTa: true } } },
  });

  return NextResponse.json(bill, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session || !["ADMIN", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const sessionFilter = searchParams.get("session") as Session | null;

  const where: Record<string, unknown> = {};
  if (date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    where.date = d;
  }
  if (sessionFilter) where.session = sessionFilter;

  const bills = await prisma.bill.findMany({
    where,
    include: { items: true, cashier: { select: { name: true, nameTa: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bills);
}
