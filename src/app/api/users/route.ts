import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import type { Role } from "@/generated/prisma/client";

const createSchema = z.object({
  name: z.string().min(1),
  nameTa: z.string().min(1),
  username: z.string().min(3).regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, underscores"),
  pin: z.string().length(4).regex(/^\d{4}$/, "PIN must be 4 digits"),
  role: z.enum(["ADMIN", "MANAGER", "CASHIER"]),
});

export async function GET(req: NextRequest) {
  let session = null;
  try { session = await auth(); } catch {}

  // Unauthenticated: return minimal active user list for login dropdown
  if (!session) {
    const users = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true, nameTa: true, username: true, role: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(users);
  }

  // Admin: return full user list
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, nameTa: true, username: true, role: true, isActive: true, createdAt: true },
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });

  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const exists = await prisma.user.findUnique({ where: { username: parsed.data.username } });
  if (exists) {
    return NextResponse.json({ error: "Username already taken" }, { status: 409 });
  }

  const hashedPin = await bcrypt.hash(parsed.data.pin, 12);
  const user = await prisma.user.create({
    data: {
      ...parsed.data,
      pin: hashedPin,
      role: parsed.data.role as Role,
    },
    select: { id: true, name: true, nameTa: true, username: true, role: true, isActive: true },
  });

  return NextResponse.json(user, { status: 201 });
}
