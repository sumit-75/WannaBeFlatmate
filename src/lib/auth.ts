import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "@/lib/auth.config";
import { prisma } from "@/lib/db";
import { getAdminEmails, isDatabaseConfigured } from "@/lib/env";

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma as unknown as Parameters<typeof PrismaAdapter>[0]),
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user }) {
      if (!isDatabaseConfigured()) {
        return "/auth/error?error=Configuration";
      }

      if (user.email) {
        const existing = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, banned: true, role: true },
        });

        if (existing?.banned) {
          return "/auth/error?error=Banned";
        }

        if (existing && isAdminEmail(user.email) && existing.role !== "ADMIN") {
          await prisma.user.update({
            where: { id: existing.id },
            data: { role: "ADMIN" },
          });
        }
      }

      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user?.id) {
        token.id = user.id;
      }

      const userId = (token.id ?? token.sub) as string | undefined;
      if (userId && (user || trigger === "update") && isDatabaseConfigured()) {
        const dbUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true, banned: true },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.banned = dbUser.banned;
        }
      }

      token.role = token.role ?? "USER";
      token.banned = Boolean(token.banned);
      return token;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id && isAdminEmail(user.email) && isDatabaseConfigured()) {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: "ADMIN" },
        });
      }
    },
  },
});
