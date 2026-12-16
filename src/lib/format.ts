import type {
  GenderPreference,
  ListingType,
  RoomType,
} from "@/types";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN").format(amount);
}

export function formatCompactInr(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const k = amount / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${amount}`;
}

export function formatCalendarDateDisplay(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatPostedDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatListingTypeLabel(type: ListingType): string {
  return type === "OFFERING"
    ? "I have a room/flat"
    : "I need a room/flatmate";
}

export function formatListingTypeShort(type: ListingType): string {
  return type === "OFFERING" ? "Have room/flat" : "Need room/flatmate";
}

export function formatRoomTypeLabel(roomType: RoomType): string {
  return roomType === "PRIVATE" ? "Private room" : "Shared room";
}

export function formatGenderLabel(gender: GenderPreference): string {
  if (gender === "MALE") return "Male only";
  if (gender === "FEMALE") return "Female only";
  return "Any gender";
}

export function getUserInitials(
  name: string | null | undefined,
  fallback = "WF"
): string {
  const source = name?.trim();
  if (!source) return fallback;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
