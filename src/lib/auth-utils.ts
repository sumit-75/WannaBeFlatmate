import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { sanitizeCallbackUrl } from "@/lib/auth-shared";
import { isDatabaseConnectionError, prisma } from "@/lib/db";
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

export interface GetCurrentUserOptions {
  allowJwtFallbackOnTransientError?: boolean;
}

async function queryUserWithRetry(userId: string): Promise<CurrentUser | null> {
  const select = {
    id: true,
    name: true,
    email: true,
    image: true,
    role: true,
    banned: true,
  } as const;

  try {
    return await prisma.user.findUnique({ where: { id: userId }, select });
  } catch (error) {
    if (!isDatabaseConnectionError(error)) {
      throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    return prisma.user.findUnique({ where: { id: userId }, select });
  }
}

export async function getCurrentUser(
  options?: GetCurrentUserOptions
): Promise<CurrentUser | null> {
  await io();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return null;
  }

  try {
    const dbUser = await queryUserWithRetry(userId);
    if (!dbUser || dbUser.banned) {
      return null;
    }
    return dbUser;
  } catch (error) {
    if (
      options?.allowJwtFallbackOnTransientError &&
      isDatabaseConnectionError(error) &&
      session.user?.email &&
      !session.user.banned
    ) {
      console.warn(
        "Database unreachable in getCurrentUser; using signed session fallback."
      );
      return {
        id: userId,
        name: session.user.name ?? null,
        email: session.user.email,
        image: session.user.image ?? null,
        role: (session.user.role as UserRole | undefined) ?? "USER",
        banned: false,
      };
    }
    throw error;
  }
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
