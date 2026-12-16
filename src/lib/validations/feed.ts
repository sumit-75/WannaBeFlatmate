import { LISTINGS_PER_PAGE } from "@/lib/constants";
import { parseCalendarDate } from "@/lib/validations/listing";
import {
  GENDER_PREFERENCES,
  LISTING_TYPES,
  ROOM_TYPES,
  type GenderPreference,
  type ListingType,
  type RoomType,
} from "@/types";

export interface FeedFilters {
  q: string;
  type: ListingType | "ALL";
  area: string;
  minRent?: number;
  maxRent?: number;
  roomType: RoomType | "ALL";
  gender: GenderPreference | "ALL";
  availableBy: string;
  page: number;
}

export const DEFAULT_FEED_FILTERS: FeedFilters = {
  q: "",
  type: "ALL",
  area: "",
  minRent: undefined,
  maxRent: undefined,
  roomType: "ALL",
  gender: "ALL",
  availableBy: "",
  page: 1,
};

function readSingleParam(
  value: string | string[] | undefined
): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

function parseOptionalInt(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 0) return undefined;
  return num;
}

export function parseFeedSearchParams(
  raw: Record<string, string | string[] | undefined>
): FeedFilters {
  const q = (readSingleParam(raw.q) ?? "").trim().slice(0, 80);
  const area = (readSingleParam(raw.area) ?? "").trim().slice(0, 80);

  const rawType = readSingleParam(raw.type);
  const type: ListingType | "ALL" =
    rawType && (LISTING_TYPES as readonly string[]).includes(rawType)
      ? (rawType as ListingType)
      : "ALL";

  const rawRoomType = readSingleParam(raw.roomType);
  const roomType: RoomType | "ALL" =
    rawRoomType && (ROOM_TYPES as readonly string[]).includes(rawRoomType)
      ? (rawRoomType as RoomType)
      : "ALL";

  const rawGender = readSingleParam(raw.gender);
  const gender: GenderPreference | "ALL" =
    rawGender && (GENDER_PREFERENCES as readonly string[]).includes(rawGender)
      ? (rawGender as GenderPreference)
      : "ALL";

  let minRent = parseOptionalInt(readSingleParam(raw.minRent));
  let maxRent = parseOptionalInt(readSingleParam(raw.maxRent));
  if (
    minRent !== undefined &&
    maxRent !== undefined &&
    minRent > maxRent
  ) {
    [minRent, maxRent] = [maxRent, minRent];
  }

  const rawDate = (readSingleParam(raw.availableBy) ?? "").trim();
  const availableBy = parseCalendarDate(rawDate) ? rawDate : "";

  const parsedPage = parseOptionalInt(readSingleParam(raw.page));
  const page = parsedPage && parsedPage >= 1 ? parsedPage : 1;

  return {
    q,
    type,
    area,
    minRent,
    maxRent,
    roomType,
    gender,
    availableBy,
    page,
  };
}

export function buildFeedUrl(
  filters: Partial<FeedFilters>,
  overrides: Partial<FeedFilters> = {}
): string {
  const merged: FeedFilters = {
    ...DEFAULT_FEED_FILTERS,
    ...filters,
    ...overrides,
  };

  const params = new URLSearchParams();
  if (merged.q.trim()) params.set("q", merged.q.trim());
  if (merged.type !== "ALL") params.set("type", merged.type);
  if (merged.area.trim()) params.set("area", merged.area.trim());
  if (merged.minRent !== undefined)
    params.set("minRent", String(merged.minRent));
  if (merged.maxRent !== undefined)
    params.set("maxRent", String(merged.maxRent));
  if (merged.roomType !== "ALL") params.set("roomType", merged.roomType);
  if (merged.gender !== "ALL") params.set("gender", merged.gender);
  if (merged.availableBy) params.set("availableBy", merged.availableBy);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function countActiveFilters(filters: FeedFilters): number {
  let count = 0;
  if (filters.q) count += 1;
  if (filters.type !== "ALL") count += 1;
  if (filters.area) count += 1;
  if (filters.minRent !== undefined || filters.maxRent !== undefined)
    count += 1;
  if (filters.roomType !== "ALL") count += 1;
  if (filters.gender !== "ALL") count += 1;
  if (filters.availableBy) count += 1;
  return count;
}

export { LISTINGS_PER_PAGE };
