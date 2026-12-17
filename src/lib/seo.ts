import { APP_NAME } from "@/lib/constants";
import { getPublicEnv } from "@/lib/env";
import { formatInr, formatRoomTypeLabel } from "@/lib/format";
import type { ListingType, RoomType } from "@/types";

export interface ShareListingInput {
  id: string;
  title: string;
  type: ListingType;
  area: string;
  rent: number;
  roomType: RoomType;
}

export function getSiteUrl(): string {
  return getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
}

export function buildListingPath(listingId: string): string {
  return `/listing/${encodeURIComponent(listingId)}`;
}

export function buildListingAbsoluteUrl(
  listingId: string,
  origin?: string
): string {
  const base = (origin || getSiteUrl()).replace(/\/+$/, "");
  return `${base}${buildListingPath(listingId)}`;
}

function buildShareHeadline(input: ShareListingInput): string {
  const room = formatRoomTypeLabel(input.roomType).toLowerCase();
  const rent = `₹${formatInr(input.rent)}/mo`;
  const lead =
    input.type === "OFFERING"
      ? `Room available (${room}) in ${input.area}, Bangalore`
      : `Looking for a ${room} / flatmate in ${input.area}, Bangalore`;

  return `${lead} · ${rent}`;
}

export function buildTwitterShareUrl(
  input: ShareListingInput,
  listingUrl: string
): string {
  const headline = buildShareHeadline(input);
  const text = `${headline}\n\n"${input.title}"\n\nPosted free on ${APP_NAME} (no brokers)`;
  const params = new URLSearchParams({
    text,
    url: listingUrl,
  });
  return `https://x.com/intent/tweet?${params.toString()}`;
}

export function buildWhatsAppShareUrl(
  input: ShareListingInput,
  listingUrl: string
): string {
  const headline = buildShareHeadline(input);
  const text = `${headline}\n"${input.title}"\n\nView details on ${APP_NAME}:\n${listingUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
