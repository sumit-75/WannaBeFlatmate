export const USER_ROLES = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const LISTING_TYPES = ["OFFERING", "SEEKING"] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const ROOM_TYPES = ["PRIVATE", "SHARED"] as const;
export type RoomType = (typeof ROOM_TYPES)[number];

export const GENDER_PREFERENCES = ["ANY", "MALE", "FEMALE"] as const;
export type GenderPreference = (typeof GENDER_PREFERENCES)[number];

export const LISTING_STATUSES = ["ACTIVE", "HIDDEN", "FILLED"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
