import { z } from "zod";
import { MAX_PHOTOS_PER_LISTING } from "@/lib/constants";
import {
  GENDER_PREFERENCES,
  LISTING_TYPES,
  ROOM_TYPES,
} from "@/types";

const CALENDAR_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TELEGRAM_USERNAME_REGEX = /^[a-zA-Z0-9_]{5,32}$/;
const INSTAGRAM_USERNAME_REGEX = /^(?!.*\.\.)[a-zA-Z0-9._]{1,30}$/;
const X_USERNAME_REGEX = /^[a-zA-Z0-9_]{1,15}$/;
const LINKEDIN_SLUG_REGEX = /^[a-zA-Z0-9._%-]{3,100}$/;

function stripUrlNoise(raw: string): string {
  return raw.trim().split(/[?#]/)[0]!.replace(/\/+$/, "").trim();
}

export function parseCalendarDate(value: string): Date | null {
  if (!CALENDAR_DATE_REGEX.test(value)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate;
}

export function formatCalendarDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getBangaloreTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isAllowedUploadThingUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === "utfs.io" ||
      host === "ufs.sh" ||
      host.endsWith(".ufs.sh")
    );
  } catch {
    return false;
  }
}

export function normalizeWhatsapp(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]/g, "");
  if (!cleaned) return null;

  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  if (/^0[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned.slice(1)}`;
  }
  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (/^\+[1-9]\d{9,14}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}

export function normalizeTelegram(raw: string): string | null {
  let cleaned = raw.trim();
  if (!cleaned) return null;

  cleaned = cleaned
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^t\.me\//i, "")
    .replace(/^@+/, "")
    .replace(/\/.*$/, "")
    .trim();

  if (!TELEGRAM_USERNAME_REGEX.test(cleaned)) {
    return null;
  }

  return cleaned;
}

export function normalizeInstagram(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let handle = trimmed;
  if (/^(https?:\/\/|www\.|instagram\.com|m\.instagram\.com|instagr\.am)/i.test(trimmed)) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
      );
      const host = url.hostname.toLowerCase();
      if (
        host !== "instagram.com" &&
        host !== "www.instagram.com" &&
        host !== "m.instagram.com" &&
        host !== "instagr.am"
      ) {
        return null;
      }
      handle = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } catch {
      return null;
    }
  } else {
    handle = stripUrlNoise(trimmed);
  }

  handle = handle.replace(/^@+/, "").trim();
  if (!handle || handle.endsWith(".") || !INSTAGRAM_USERNAME_REGEX.test(handle)) {
    return null;
  }

  return handle;
}

export function normalizeLinkedin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let slug = trimmed;
  if (/^(https?:\/\/|www\.|linkedin\.com|[a-z]{2}\.linkedin\.com)/i.test(trimmed)) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
      );
      const host = url.hostname.toLowerCase();
      if (host !== "linkedin.com" && !host.endsWith(".linkedin.com")) {
        return null;
      }
      const segments = url.pathname.split("/").filter(Boolean);
      if (segments[0]?.toLowerCase() !== "in" || !segments[1]) {
        return null;
      }
      slug = segments[1];
    } catch {
      return null;
    }
  } else {
    slug = stripUrlNoise(trimmed)
      .replace(/^\/?in\//i, "")
      .replace(/^@+/, "");
  }

  if (!slug || !LINKEDIN_SLUG_REGEX.test(slug)) {
    return null;
  }

  return slug;
}

export function normalizeXHandle(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let handle = trimmed;
  if (/^(https?:\/\/|www\.|x\.com|twitter\.com|mobile\.twitter\.com)/i.test(trimmed)) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
      );
      const host = url.hostname.toLowerCase();
      if (
        host !== "x.com" &&
        host !== "www.x.com" &&
        host !== "twitter.com" &&
        host !== "www.twitter.com" &&
        host !== "mobile.twitter.com"
      ) {
        return null;
      }
      handle = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } catch {
      return null;
    }
  } else {
    handle = stripUrlNoise(trimmed);
  }

  handle = handle.replace(/^@+/, "").trim();
  if (!handle || !X_USERNAME_REGEX.test(handle)) {
    return null;
  }

  return handle;
}

export const listingFormSchema = z
  .object({
    type: z.enum(LISTING_TYPES),
    title: z
      .string()
      .trim()
      .min(8, "Title must be at least 8 characters")
      .max(120, "Title must be 120 characters or less"),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(2000, "Description must be 2000 characters or less"),
    area: z
      .string()
      .trim()
      .min(2, "Enter a Bangalore locality (e.g., Koramangala)")
      .max(80, "Locality must be 80 characters or less"),
    rent: z
      .number()
      .int("Monthly rent must be a whole number")
      .min(1000, "Monthly rent must be at least ₹1,000")
      .max(500000, "Monthly rent cannot exceed ₹5,00,000"),
    deposit: z
      .number()
      .int("Security deposit must be a whole number")
      .min(0, "Deposit cannot be negative")
      .max(2500000, "Deposit cannot exceed ₹25,00,000"),
    roomType: z.enum(ROOM_TYPES),
    availableFrom: z
      .string()
      .refine(
        (value) => parseCalendarDate(value) !== null,
        "Choose a valid move-in date"
      ),
    genderPreference: z.enum(GENDER_PREFERENCES),
    tags: z
      .array(z.string().trim().min(1).max(32))
      .max(10, "Select up to 10 tags"),
    photos: z
      .array(
        z
          .string()
          .url("Invalid photo URL")
          .refine(
            isAllowedUploadThingUrl,
            "Photos must be uploaded via UploadThing"
          )
      )
      .max(
        MAX_PHOTOS_PER_LISTING,
        `Maximum ${MAX_PHOTOS_PER_LISTING} photos allowed`
      ),
    whatsapp: z.string().trim(),
    telegram: z.string().trim(),
    instagram: z.string().trim(),
    linkedin: z.string().trim(),
    xHandle: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    const hasWhatsappInput = data.whatsapp.length > 0;
    const hasTelegramInput = data.telegram.length > 0;

    if (!hasWhatsappInput && !hasTelegramInput) {
      ctx.addIssue({
        code: "custom",
        path: ["whatsapp"],
        message: "Provide at least a WhatsApp number or Telegram username",
      });
      ctx.addIssue({
        code: "custom",
        path: ["telegram"],
        message: "Provide at least a WhatsApp number or Telegram username",
      });
    } else {
      if (hasWhatsappInput && normalizeWhatsapp(data.whatsapp) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["whatsapp"],
          message:
            "Enter a valid 10-digit Indian mobile or +countrycode number",
        });
      }

      if (hasTelegramInput && normalizeTelegram(data.telegram) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["telegram"],
          message:
            "Enter a valid Telegram username (5–32 letters, numbers, or _)",
        });
      }
    }

    if (data.type === "SEEKING") {
      if (data.instagram.length > 0 && normalizeInstagram(data.instagram) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["instagram"],
          message: "Enter a valid Instagram username or profile URL",
        });
      }

      if (data.linkedin.length > 0 && normalizeLinkedin(data.linkedin) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["linkedin"],
          message: "Enter a valid LinkedIn /in/ username or profile URL",
        });
      }

      if (data.xHandle.length > 0 && normalizeXHandle(data.xHandle) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["xHandle"],
          message: "Enter a valid X username or profile URL",
        });
      }
    }
  });

export type ListingFormValues = z.infer<typeof listingFormSchema>;
