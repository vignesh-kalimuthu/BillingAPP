import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type { Session, Category } from "@/generated/prisma/client";

const updateSchema = z.object({
  nameEn: z.string().min(1).optional(),
  nameTa: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  session: z.enum(["BREAKFAST", "LUNCH", "DINNER"]).optional(),
  category: z.enum(["VEG", "EGG"]).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || !["ADMIN", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.session) data.session = parsed.data.session as Session;
  if (parsed.data.category) data.category = parsed.data.category as Category;

  const item = await prisma.menuItem.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const inUse = await prisma.billItem.findFirst({ where: { menuItemId: id } });
  if (inUse) {
    return NextResponse.json(
      { error: "Item is used in bills. Deactivate it instead." },
      { status: 409 }
    );
  }

  await prisma.menuItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
