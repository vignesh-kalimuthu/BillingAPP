import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default async function proxy(req: NextRequest) {
  const session = await auth();
  const { pathname } = req.nextUrl;

  const isPublic =
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname === "/api/users";
  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (session && pathname === "/") {
    return NextResponse.redirect(new URL("/billing", req.url));
  }

  // Manager/Cashier cannot access /settings
  if (session && pathname.startsWith("/settings") && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/billing", req.url));
  }

  // Cashier cannot access /reports or /menu
  if (
    session &&
    session.user.role === "CASHIER" &&
    (pathname.startsWith("/reports") || pathname.startsWith("/menu"))
  ) {
    return NextResponse.redirect(new URL("/billing", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
