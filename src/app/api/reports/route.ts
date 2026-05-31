import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session || !["ADMIN", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");
  const range = searchParams.get("range") ?? "day"; // "day" | "week"

  const targetDate = dateParam ? new Date(dateParam) : new Date();
  targetDate.setHours(0, 0, 0, 0);

  // For weekly range, go back 7 days
  const fromDate = new Date(targetDate);
  if (range === "week") fromDate.setDate(fromDate.getDate() - 6);

  const toDate = new Date(targetDate);
  toDate.setHours(23, 59, 59, 999);

  // All completed bills in range
  const bills = await prisma.bill.findMany({
    where: {
      date: { gte: fromDate, lte: targetDate },
      status: "COMPLETED",
    },
    include: {
      items: true,
      cashier: { select: { name: true, nameTa: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  // Session breakdown for selected day
  const todayBills = bills.filter((b) => {
    const d = new Date(b.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === targetDate.getTime();
  });

  const sessions = ["BREAKFAST", "LUNCH", "DINNER"] as const;
  const sessionBreakdown = sessions.map((s) => {
    const sessionBills = todayBills.filter((b) => b.session === s);
    return {
      session: s,
      billCount: sessionBills.length,
      total: sessionBills.reduce((sum, b) => sum + Number(b.total), 0),
      subtotal: sessionBills.reduce((sum, b) => sum + Number(b.subtotal), 0),
      gst: sessionBills.reduce((sum, b) => sum + Number(b.cgst) + Number(b.sgst), 0),
    };
  });

  // Daily totals for chart (last 7 days)
  const dailyMap = new Map<string, number>();
  for (const bill of bills) {
    const d = new Date(bill.date);
    const key = d.toISOString().split("T")[0];
    dailyMap.set(key, (dailyMap.get(key) ?? 0) + Number(bill.total));
  }

  // Fill in missing days with 0
  const dailyTotals: { date: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(targetDate);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    dailyTotals.push({ date: key, total: dailyMap.get(key) ?? 0 });
  }

  // Top items today
  const itemMap = new Map<string, { nameTa: string; nameEn: string; qty: number; revenue: number }>();
  for (const bill of todayBills) {
    for (const item of bill.items) {
      const existing = itemMap.get(item.menuItemId) ?? {
        nameTa: item.itemNameTa,
        nameEn: item.itemNameEn,
        qty: 0,
        revenue: 0,
      };
      itemMap.set(item.menuItemId, {
        ...existing,
        qty: existing.qty + item.quantity,
        revenue: existing.revenue + Number(item.lineTotal),
      });
    }
  }

  const topItems = Array.from(itemMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const dayTotal = todayBills.reduce((sum, b) => sum + Number(b.total), 0);
  const dayBillCount = todayBills.length;
  const dayGst = todayBills.reduce((sum, b) => sum + Number(b.cgst) + Number(b.sgst), 0);

  return NextResponse.json({
    date: targetDate.toISOString().split("T")[0],
    dayTotal,
    dayBillCount,
    dayGst,
    sessionBreakdown,
    dailyTotals,
    topItems,
  });
}
