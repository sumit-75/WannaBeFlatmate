"use server";

import crypto from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth-utils";
import {
  AUTO_HIDE_REPORT_THRESHOLD,
  FEED_CACHE_TAG,
  MAX_ACTIVE_LISTINGS_PER_USER,
  MAX_NEW_LISTINGS_PER_DAY,
} from "@/lib/constants";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import {
  listingFormSchema,
  normalizeInstagram,
  normalizeLinkedin,
  normalizeTelegram,
  normalizeWhatsapp,
  normalizeXHandle,
  parseCalendarDate,
  type ListingFormValues,
} from "@/lib/validations/listing";
import {
  reportListingSchema,
  type ReportListingValues,
} from "@/lib/validations/report";
import type { ActionResult, ListingStatus } from "@/types";

function slugifySegment(text: string, maxLength: number): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

function generateListingSlugId(area: string, title: string): string {
  const areaSlug = slugifySegment(area, 18) || "bangalore";
  const titleSlug = slugifySegment(title, 26) || "listing";
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${areaSlug}-${titleSlug}-${suffix}`;
}

function normalizeListingWriteFields(data: ListingFormValues) {
  const availableFrom = parseCalendarDate(data.availableFrom);
  if (!availableFrom) {
    return {
      ok: false as const,
      error: "Choose a valid move-in date.",
      fieldErrors: { availableFrom: ["Choose a valid move-in date"] },
    };
  }

  const whatsapp = data.whatsapp ? normalizeWhatsapp(data.whatsapp) : null;
  const telegram = data.telegram ? normalizeTelegram(data.telegram) : null;

  if (!whatsapp && !telegram) {
    return {
      ok: false as const,
      error: "Provide at least a valid WhatsApp number or Telegram username.",
    };
  }

  const isSeeking = data.type === "SEEKING";
  const tags = Array.from(
    new Set(data.tags.map((tag) => tag.trim()).filter(Boolean))
  );
  // Seekers do not attach room photos; hosts do not attach seeker social profiles
  const photos = isSeeking ? [] : Array.from(new Set(data.photos));
  const instagram =
    isSeeking && data.instagram ? normalizeInstagram(data.instagram) : null;
  const linkedin =
    isSeeking && data.linkedin ? normalizeLinkedin(data.linkedin) : null;
  const xHandle =
    isSeeking && data.xHandle ? normalizeXHandle(data.xHandle) : null;

  return {
    ok: true as const,
    fields: {
      type: data.type,
      title: data.title,
      description: data.description,
      area: data.area,
      rent: data.rent,
      deposit: data.deposit,
      roomType: data.roomType,
      availableFrom,
      genderPreference: data.genderPreference,
      tags,
      photos,
      whatsapp,
      telegram,
      instagram,
      linkedin,
      xHandle,
    },
  };
}

export async function createListingAction(
  input: ListingFormValues
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      error: "Please sign in with Google before posting a listing.",
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      error: "Database is not configured yet.",
    };
  }

  const parsed = listingFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid listing data";
    return {
      ok: false,
      error: firstIssue,
      fieldErrors,
    };
  }

  const normalized = normalizeListingWriteFields(parsed.data);
  if (!normalized.ok) {
    return normalized;
  }

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const result = await prisma.$transaction(async (tx) => {
    const [activeCount, recentCount] = await Promise.all([
      tx.listing.count({
        where: {
          userId: user.id,
          status: "ACTIVE",
        },
      }),
      tx.listing.count({
        where: {
          userId: user.id,
          createdAt: { gte: oneDayAgo },
        },
      }),
    ]);

    if (activeCount >= MAX_ACTIVE_LISTINGS_PER_USER) {
      return {
        ok: false as const,
        error: `You already have ${MAX_ACTIVE_LISTINGS_PER_USER} active listings. Mark one as filled or delete one on My Listings first.`,
      };
    }

    if (recentCount >= MAX_NEW_LISTINGS_PER_DAY) {
      return {
        ok: false as const,
        error: `Daily limit reached: you can post up to ${MAX_NEW_LISTINGS_PER_DAY} new listings per 24 hours.`,
      };
    }

    const created = await tx.listing.create({
      data: {
        id: generateListingSlugId(
          normalized.fields.area,
          normalized.fields.title
        ),
        userId: user.id,
        ...normalized.fields,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    return { ok: true as const, id: created.id };
  }, { maxWait: 10000, timeout: 15000 });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/my-listings");

  return { ok: true, data: { id: result.id } };
}

export async function editListingAction(
  listingId: string,
  input: ListingFormValues
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      error: "Please sign in with Google to edit a listing.",
    };
  }

  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const trimmedId = listingId.trim();
  if (!trimmedId) {
    return { ok: false, error: "Invalid listing ID." };
  }

  const parsed = listingFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid listing data";
    return { ok: false, error: firstIssue, fieldErrors };
  }

  const normalized = normalizeListingWriteFields(parsed.data);
  if (!normalized.ok) {
    return normalized;
  }

  const existing = await prisma.listing.findUnique({
    where: { id: trimmedId },
    select: { id: true, userId: true },
  });

  if (!existing) {
    return { ok: false, error: "Listing not found." };
  }

  if (existing.userId !== user.id) {
    return { ok: false, error: "You can only edit your own listings." };
  }

  await prisma.listing.update({
    where: { id: existing.id },
    data: normalized.fields,
  });

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath(`/listing/${existing.id}`);
  revalidatePath("/my-listings");

  return { ok: true, data: { id: existing.id } };
}

export async function deleteListingAction(
  listingId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const trimmedId = listingId.trim();
  if (!trimmedId) {
    return { ok: false, error: "Invalid listing ID." };
  }

  const existing = await prisma.listing.findUnique({
    where: { id: trimmedId },
    select: { id: true, userId: true },
  });

  if (!existing) {
    return { ok: false, error: "Listing not found." };
  }

  if (existing.userId !== user.id) {
    return { ok: false, error: "You can only delete your own listings." };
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

const ownerStatusInputSchema = z.object({
  listingId: z.string().trim().min(1, "Listing ID is required"),
  nextStatus: z.enum(["ACTIVE", "FILLED"]),
});

export async function markListingStatusByOwnerAction(
  listingId: string,
  nextStatus: "ACTIVE" | "FILLED"
): Promise<ActionResult<{ status: ListingStatus }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const parsed = ownerStatusInputSchema.safeParse({ listingId, nextStatus });
  if (!parsed.success) {
    return { ok: false, error: "Invalid status update request." };
  }

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.listing.findUnique({
      where: { id: parsed.data.listingId },
      select: { id: true, userId: true, status: true },
    });

    if (!existing) {
      return { ok: false as const, error: "Listing not found." };
    }

    if (existing.userId !== user.id) {
      return {
        ok: false as const,
        error: "You can only update your own listings.",
      };
    }

    if (existing.status === "HIDDEN") {
      return {
        ok: false as const,
        error:
          "This listing is hidden by moderation and can only be restored by an admin.",
      };
    }

    if (existing.status === parsed.data.nextStatus) {
      return { ok: true as const, status: existing.status };
    }

    if (parsed.data.nextStatus === "ACTIVE") {
      const activeCount = await tx.listing.count({
        where: { userId: user.id, status: "ACTIVE" },
      });
      if (activeCount >= MAX_ACTIVE_LISTINGS_PER_USER) {
        return {
          ok: false as const,
          error: `You already have ${MAX_ACTIVE_LISTINGS_PER_USER} active listings. Mark another as filled or delete it before reopening this one.`,
        };
      }
    }

    const updated = await tx.listing.update({
      where: { id: existing.id },
      data: { status: parsed.data.nextStatus },
      select: { status: true },
    });

    return { ok: true as const, status: updated.status };
  }, { maxWait: 10000, timeout: 15000 });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(FEED_CACHE_TAG);
  revalidatePath("/");
  revalidatePath(`/listing/${parsed.data.listingId}`);
  revalidatePath("/my-listings");

  return { ok: true, data: { status: result.status } };
}

export async function reportListingAction(
  input: ReportListingValues
): Promise<ActionResult<{ reportCount: number; autoHidden: boolean }>> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      error: "Please sign in with Google to report a listing.",
    };
  }

  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const parsed = reportListingSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid report data";
    return { ok: false, error: firstIssue, fieldErrors };
  }

  const { listingId, category, details } = parsed.data;
  const reasonText = details ? `${category}: ${details}` : category;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findUnique({
        where: { id: listingId },
        select: {
          id: true,
          userId: true,
          status: true,
          user: { select: { banned: true } },
        },
      });

      if (!listing || listing.user.banned) {
        return { ok: false as const, error: "Listing not found." };
      }

      if (listing.userId === user.id) {
        return {
          ok: false as const,
          error: "You cannot report your own listing.",
        };
      }

      if (listing.status === "HIDDEN") {
        return {
          ok: false as const,
          error:
            "This listing is already hidden and queued for admin moderation.",
        };
      }

      const duplicate = await tx.report.findUnique({
        where: {
          listingId_reporterId: {
            listingId,
            reporterId: user.id,
          },
        },
        select: { id: true },
      });

      if (duplicate) {
        return {
          ok: false as const,
          error: "You have already reported this listing.",
        };
      }

      await tx.report.create({
        data: {
          listingId,
          reporterId: user.id,
          reason: reasonText,
        },
      });

      const reportCount = await tx.report.count({
        where: { listingId },
      });

      const autoHidden = reportCount >= AUTO_HIDE_REPORT_THRESHOLD;

      await tx.listing.update({
        where: { id: listingId },
        data: {
          reportCount,
          ...(autoHidden ? { status: "HIDDEN" } : {}),
        },
      });

      return {
        ok: true as const,
        reportCount,
        autoHidden,
      };
    }, { maxWait: 10000, timeout: 15000 });

    if (!result.ok) {
      return { ok: false, error: result.error };
    }

    if (result.autoHidden) {
      updateTag(FEED_CACHE_TAG);
    }
    revalidatePath("/");
    revalidatePath(`/listing/${listingId}`);
    revalidatePath("/my-listings");
    revalidatePath("/admin");

    return {
      ok: true,
      data: {
        reportCount: result.reportCount,
        autoHidden: result.autoHidden,
      },
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false,
        error: "You have already reported this listing.",
      };
    }
    throw error;
  }
}
