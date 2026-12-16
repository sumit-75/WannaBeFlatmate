import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";
import type { UserRole } from "@/types";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      banned: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    banned?: boolean;
  }
}

declare module "@auth/core/jwt" {
  interface JWT extends DefaultJWT {
    id?: string;
    role?: UserRole;
    banned?: boolean;
  }
}
