"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-utils";
import { FEED_CACHE_TAG } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import type { ActionResult } from "@/types";

const idSchema = z.string().trim().min(1, "ID is required");

async function requireAdminActor() {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false as const, error: "Please sign in first." };
  }
  if (user.role !== "ADMIN") {
    return { ok: false as const, error: "Forbidden: Admin access required." };
  }
  if (!isDatabaseConfigured()) {
    return { ok: false as const, error: "Database is not configured." };
  }
  return { ok: true as const, actor: user };
}

export async function restoreListingByAdminAction(
  listingId: string
): Promise<ActionResult> {
  const auth = await requireAdminActor();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = idSchema.safeParse(listingId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid listing ID." };
  }

  const existing = await prisma.listing.findUnique({
    where: { id: parsed.data },
    select: { id: true, user: { select: { banned: true } } },
  });

  if (!existing) {
    return { ok: false, error: "Listing not found." };
  }

  if (existing.user.banned) {
    return {
      ok: false,
      error: "Unban the listing owner before restoring their listing.",
    };
  }

  await prisma.$transaction([
    prisma.report.deleteMany({
      where: { listingId: existing.id },
    }),
    prisma.listing.update({
      where: { id: existing.id },
      data: {
        status: "ACTIVE",
        reportCount: 0,
      },
    }),
  ]);

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath(`/listing/${existing.id}`);
  revalidatePath("/my-listings");
  revalidatePath("/admin");

  return { ok: true, data: undefined };
}

export async function deleteListingByAdminAction(
  listingId: string
): Promise<ActionResult> {
  const auth = await requireAdminActor();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = idSchema.safeParse(listingId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid listing ID." };
  }

  const existing = await prisma.listing.findUnique({
    where: { id: parsed.data },
    select: { id: true },
  });

  if (!existing) {
    return { ok: false, error: "Listing not found." };
  }

  await prisma.listing.delete({
    where: { id: existing.id },
  });

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath(`/listing/${existing.id}`);
  revalidatePath("/my-listings");
  revalidatePath("/admin");

  return { ok: true, data: undefined };
}

export async function banUserByAdminAction(
  targetUserId: string
): Promise<ActionResult> {
  const auth = await requireAdminActor();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = idSchema.safeParse(targetUserId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid user ID." };
  }

  if (parsed.data === auth.actor.id) {
    return { ok: false, error: "You cannot ban your own admin account." };
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data },
    select: { id: true, role: true, banned: true },
  });

  if (!target) {
    return { ok: false, error: "User not found." };
  }

  if (target.role === "ADMIN") {
    return { ok: false, error: "Cannot ban another administrator." };
  }

  if (target.banned) {
    return { ok: false, error: "User is already banned." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: target.id },
      data: {
        banned: true,
        bannedAt: new Date(),
      },
    }),
    prisma.listing.updateMany({
      where: {
        userId: target.id,
        status: "ACTIVE",
      },
      data: {
        status: "HIDDEN",
      },
    }),
  ]);

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/my-listings");
  revalidatePath("/admin");

  return { ok: true, data: undefined };
}

export async function unbanUserByAdminAction(
  targetUserId: string
): Promise<ActionResult> {
  const auth = await requireAdminActor();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = idSchema.safeParse(targetUserId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid user ID." };
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data },
    select: { id: true, banned: true },
  });

  if (!target) {
    return { ok: false, error: "User not found." };
  }

  if (!target.banned) {
    return { ok: false, error: "User is not banned." };
  }

  await prisma.user.update({
    where: { id: target.id },
    data: {
      banned: false,
      bannedAt: null,
    },
  });

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/admin");

  return { ok: true, data: undefined };
}
