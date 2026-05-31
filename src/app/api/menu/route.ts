import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type { Session, Category } from "@/generated/prisma/client";

const createSchema = z.object({
  nameEn: z.string().min(1, "English name required"),
  nameTa: z.string().min(1, "Tamil name required"),
  price: z.number().positive("Price must be positive"),
  session: z.enum(["BREAKFAST", "LUNCH", "DINNER"]),
  category: z.enum(["VEG", "EGG"]),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const sessionFilter = searchParams.get("session") as Session | null;

  const items = await prisma.menuItem.findMany({
    where: sessionFilter ? { session: sessionFilter } : undefined,
    orderBy: [{ session: "asc" }, { sortOrder: "asc" }, { nameEn: "asc" }],
  });

  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || !["ADMIN", "MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const maxOrder = await prisma.menuItem.aggregate({
    _max: { sortOrder: true },
    where: { session: parsed.data.session as Session },
  });

  const item = await prisma.menuItem.create({
    data: {
      ...parsed.data,
      price: parsed.data.price,
      session: parsed.data.session as Session,
      category: parsed.data.category as Category,
      sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
    },
  });

  return NextResponse.json(item, { status: 201 });
}
