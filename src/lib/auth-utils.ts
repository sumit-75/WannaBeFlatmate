import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { sanitizeCallbackUrl } from "@/lib/auth-shared";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import type { UserRole } from "@/types";

export interface CurrentUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: UserRole;
  banned: boolean;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      banned: true,
    },
  });

  if (!dbUser || dbUser.banned) {
    return null;
  }

  return dbUser;
}

export async function requireUser(callbackPath?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    const safeCallback = sanitizeCallbackUrl(callbackPath);
    const query =
      safeCallback !== "/"
        ? `?login=1&callbackUrl=${encodeURIComponent(safeCallback)}`
        : "?login=1";
    redirect(`/${query}`);
  }
  return user;
}

export type AdminCheckResult =
  | { authorized: true; user: CurrentUser }
  | { authorized: false; user: CurrentUser };

export async function checkAdminAccess(
  callbackPath = "/admin"
): Promise<AdminCheckResult> {
  const user = await requireUser(callbackPath);
  if (user.role !== "ADMIN") {
    return { authorized: false, user };
  }
  return { authorized: true, user };
}
