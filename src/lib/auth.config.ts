import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { UserRole } from "@/types";

export const authConfig: NextAuthConfig = {
  providers: [Google],
  session: {
    strategy: "jwt",
  },
  pages: {
    error: "/auth/error",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        if (user.id) {
          token.id = user.id;
        }
        token.role = (user.role as UserRole | undefined) ?? "USER";
        token.banned = Boolean(user.banned);
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id ?? token.sub ?? "") as string;
        session.user.role = (token.role as UserRole | undefined) ?? "USER";
        session.user.banned = Boolean(token.banned);
      }
      return session;
    },
  },
};
