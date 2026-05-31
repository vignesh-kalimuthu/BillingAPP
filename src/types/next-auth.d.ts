import type { Role } from "@/generated/prisma/client";
import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: Role;
    username: string;
    nameTa: string;
  }
  interface Session {
    user: User & {
      id: string;
      role: Role;
      username: string;
      nameTa: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    username: string;
    nameTa: string;
  }
}
