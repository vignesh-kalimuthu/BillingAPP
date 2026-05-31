import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import type { Role } from "@/generated/prisma/client";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  nameTa: z.string().min(1).optional(),
  role: z.enum(["ADMIN", "MANAGER", "CASHIER"]).optional(),
  isActive: z.boolean().optional(),
  pin: z.string().length(4).regex(/^\d{4}$/).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Prevent admin from deactivating their own account
  if (id === session.user.id && parsed.data.isActive === false) {
    return NextResponse.json({ error: "Cannot deactivate your own account" }, { status: 400 });
  }

  const { pin: rawPin, role, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (role) updateData.role = role as Role;
  if (rawPin) updateData.pin = await bcrypt.hash(rawPin, 12);

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, name: true, nameTa: true, username: true, role: true, isActive: true },
  });

  return NextResponse.json(user);
}
