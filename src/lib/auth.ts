import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { Role } from "@/generated/prisma/client";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        pin: { label: "PIN", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.pin) return null;

        const user = await prisma.user.findUnique({
          where: { username: credentials.username as string, isActive: true },
        });

        if (!user) return null;

        const pinMatch = await bcrypt.compare(
          credentials.pin as string,
          user.pin
        );
        if (!pinMatch) return null;

        return {
          id: user.id,
          name: user.name,
          nameTa: user.nameTa,
          username: user.username,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: Role }).role;
        token.username = (user as { username: string }).username;
        token.nameTa = (user as { nameTa: string }).nameTa;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.username = token.username as string;
        session.user.nameTa = token.nameTa as string;
      }
      return session;
    },
  },
});
