"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import {
  MAX_ACTIVE_LISTINGS_PER_USER,
  MAX_NEW_LISTINGS_PER_DAY,
} from "@/lib/constants";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import {
  listingFormSchema,
  normalizeTelegram,
  normalizeWhatsapp,
  parseCalendarDate,
  type ListingFormValues,
} from "@/lib/validations/listing";
import type { ActionResult } from "@/types";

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

  const data = parsed.data;
  const availableFromDate = parseCalendarDate(data.availableFrom);
  if (!availableFromDate) {
    return {
      ok: false,
      error: "Choose a valid move-in date.",
      fieldErrors: { availableFrom: ["Choose a valid move-in date"] },
    };
  }

  const normalizedWhatsapp = data.whatsapp
    ? normalizeWhatsapp(data.whatsapp)
    : null;
  const normalizedTelegram = data.telegram
    ? normalizeTelegram(data.telegram)
    : null;

  if (!normalizedWhatsapp && !normalizedTelegram) {
    return {
      ok: false,
      error: "Provide at least a valid WhatsApp number or Telegram username.",
    };
  }

  const uniqueTags = Array.from(
    new Set(data.tags.map((tag) => tag.trim()).filter(Boolean))
  );
  const uniquePhotos = Array.from(new Set(data.photos));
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
        id: generateListingSlugId(data.area, data.title),
        userId: user.id,
        type: data.type,
        title: data.title,
        description: data.description,
        area: data.area,
        rent: data.rent,
        deposit: data.deposit,
        roomType: data.roomType,
        availableFrom: availableFromDate,
        genderPreference: data.genderPreference,
        tags: uniqueTags,
        photos: uniquePhotos,
        whatsapp: normalizedWhatsapp,
        telegram: normalizedTelegram,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    return { ok: true as const, id: created.id };
  });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  revalidatePath("/");
  revalidatePath("/my-listings");

  return { ok: true, data: { id: result.id } };
}
