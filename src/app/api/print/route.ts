import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";

interface PrintItem {
  itemNameTa: string;
  itemNameEn: string;
  quantity: number;
  priceAtTime: number;
  lineTotal: number;
}

interface PrintBill {
  billNumber: number;
  session: string;
  createdAt: string;
  cashierName: string;
  items: PrintItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  cashPaid: number;
  changeGiven: number;
}

const SESSION_LABEL: Record<string, string> = {
  BREAKFAST: "காலை",
  LUNCH: "மதியம்",
  DINNER: "இரவு",
};

function pad(str: string, len: number, right = false): string {
  const s = String(str);
  if (right) return s.slice(0, len).padStart(len);
  return s.slice(0, len).padEnd(len);
}

function formatReceipt(bill: PrintBill, settings: {
  restaurantNameTa: string;
  restaurantNameEn: string;
  address: string;
  gstin: string;
  thankYouMsgTa: string;
  cgstPercent: number;
  sgstPercent: number;
}): string {
  const LINE = "─".repeat(32);
  const billDate = format(new Date(bill.createdAt), "dd-MM-yyyy");
  const billTime = format(new Date(bill.createdAt), "hh:mm a");

  const lines: string[] = [
    "",
    settings.restaurantNameTa.padStart(Math.floor((32 + settings.restaurantNameTa.length) / 2)),
    settings.restaurantNameEn.padStart(Math.floor((32 + settings.restaurantNameEn.length) / 2)),
    settings.address.padStart(Math.floor((32 + settings.address.length) / 2)),
    settings.gstin ? `GSTIN: ${settings.gstin}`.padStart(Math.floor((32 + settings.gstin.length + 8) / 2)) : "",
    LINE,
    `Bill: #${String(bill.billNumber).padStart(4, "0")}  ${billDate}`,
    `Time: ${billTime}  ${SESSION_LABEL[bill.session] ?? bill.session}`,
    `Cashier: ${bill.cashierName}`,
    LINE,
  ].filter(Boolean);

  for (const item of bill.items) {
    const name = item.itemNameTa.slice(0, 18);
    const qty = `${item.quantity}x${item.priceAtTime.toFixed(0)}`;
    const total = `${item.lineTotal.toFixed(2)}`;
    lines.push(`${pad(name, 18)} ${pad(qty, 7, true)} ${pad(total, 7, true)}`);
  }

  lines.push(LINE);

  const subtotalLine = `Subtotal`;
  lines.push(`${pad(subtotalLine, 22)} ${pad(bill.subtotal.toFixed(2), 10, true)}`);

  if (bill.cgst > 0) {
    lines.push(`${pad(`CGST ${settings.cgstPercent}%`, 22)} ${pad(bill.cgst.toFixed(2), 10, true)}`);
    lines.push(`${pad(`SGST ${settings.sgstPercent}%`, 22)} ${pad(bill.sgst.toFixed(2), 10, true)}`);
  }

  lines.push(LINE);
  lines.push(`${"மொத்தம் / TOTAL".padEnd(22)} ${pad(bill.total.toFixed(2), 10, true)}`);
  lines.push(`${"Cash".padEnd(22)} ${pad(bill.cashPaid.toFixed(2), 10, true)}`);
  lines.push(`${"Change".padEnd(22)} ${pad(bill.changeGiven.toFixed(2), 10, true)}`);
  lines.push(LINE);
  lines.push(settings.thankYouMsgTa.padStart(Math.floor((32 + settings.thankYouMsgTa.length) / 2)));
  lines.push("");

  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { billId } = await req.json();
  if (!billId) return NextResponse.json({ error: "billId required" }, { status: 400 });

  const [bill, settings] = await Promise.all([
    prisma.bill.findUnique({
      where: { id: billId },
      include: {
        items: true,
        cashier: { select: { name: true, nameTa: true } },
      },
    }),
    prisma.settings.findUnique({ where: { id: 1 } }),
  ]);

  if (!bill || !settings) {
    return NextResponse.json({ error: "Bill or settings not found" }, { status: 404 });
  }

  const receiptText = formatReceipt(
    {
      billNumber: bill.billNumber,
      session: bill.session,
      createdAt: bill.createdAt.toISOString(),
      cashierName: bill.cashier.nameTa,
      items: bill.items.map((i) => ({
        itemNameTa: i.itemNameTa,
        itemNameEn: i.itemNameEn,
        quantity: i.quantity,
        priceAtTime: Number(i.priceAtTime),
        lineTotal: Number(i.lineTotal),
      })),
      subtotal: Number(bill.subtotal),
      cgst: Number(bill.cgst),
      sgst: Number(bill.sgst),
      total: Number(bill.total),
      cashPaid: Number(bill.cashPaid),
      changeGiven: Number(bill.changeGiven),
    },
    {
      restaurantNameTa: settings.restaurantNameTa,
      restaurantNameEn: settings.restaurantNameEn,
      address: settings.address,
      gstin: settings.gstin,
      thankYouMsgTa: settings.thankYouMsgTa,
      cgstPercent: Number(settings.cgstPercent),
      sgstPercent: Number(settings.sgstPercent),
    }
  );

  return NextResponse.json({ receiptText, billNumber: bill.billNumber });
}
