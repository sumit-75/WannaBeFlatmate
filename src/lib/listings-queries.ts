import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { LISTINGS_PER_PAGE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import type { FeedFilters } from "@/lib/validations/feed";
import { parseCalendarDate } from "@/lib/validations/listing";
import type {
  GenderPreference,
  ListingStatus,
  ListingType,
  RoomType,
  UserRole,
} from "@/types";

export interface UserListingQuota {
  activeCount: number;
  dailyCount: number;
}

export interface FeedListingItem {
  id: string;
  type: ListingType;
  title: string;
  description: string;
  area: string;
  rent: number;
  deposit: number;
  roomType: RoomType;
  availableFrom: Date;
  genderPreference: GenderPreference;
  tags: string[];
  photos: string[];
  createdAt: Date;
  user: {
    name: string | null;
    image: string | null;
  };
}

export interface FeedListingsResult {
  items: FeedListingItem[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface PublicListingDetail {
  id: string;
  userId: string;
  type: ListingType;
  title: string;
  description: string;
  area: string;
  rent: number;
  deposit: number;
  roomType: RoomType;
  availableFrom: Date;
  genderPreference: GenderPreference;
  tags: string[];
  photos: string[];
  status: ListingStatus;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
  hasWhatsapp: boolean;
  hasTelegram: boolean;
  hasInstagram: boolean;
  hasLinkedin: boolean;
  hasX: boolean;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

export async function getUserListingQuota(
  userId: string
): Promise<UserListingQuota> {
  if (!isDatabaseConfigured()) {
    return { activeCount: 0, dailyCount: 0 };
  }

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [activeCount, dailyCount] = await Promise.all([
    prisma.listing.count({
      where: { userId, status: "ACTIVE" },
    }),
    prisma.listing.count({
      where: { userId, createdAt: { gte: oneDayAgo } },
    }),
  ]);

  return { activeCount, dailyCount };
}

export async function getUserListings(userId: string) {
  if (!isDatabaseConfigured()) {
    return [];
  }

  return prisma.listing.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPublicFeedListings(
  filters: FeedFilters
): Promise<FeedListingsResult> {
  if (!isDatabaseConfigured()) {
    return {
      items: [],
      totalCount: 0,
      totalPages: 1,
      currentPage: 1,
    };
  }

  const andConditions: Prisma.ListingWhereInput[] = [
    { status: "ACTIVE" },
    { user: { banned: false } },
  ];

  if (filters.type !== "ALL") {
    andConditions.push({ type: filters.type });
  }

  if (filters.q) {
    andConditions.push({
      area: { contains: filters.q, mode: "insensitive" },
    });
  }

  if (filters.area) {
    andConditions.push({
      area: { contains: filters.area, mode: "insensitive" },
    });
  }

  if (filters.roomType !== "ALL") {
    andConditions.push({ roomType: filters.roomType });
  }

  if (filters.gender !== "ALL") {
    andConditions.push({ genderPreference: filters.gender });
  }

  if (filters.minRent !== undefined || filters.maxRent !== undefined) {
    andConditions.push({
      rent: {
        ...(filters.minRent !== undefined ? { gte: filters.minRent } : {}),
        ...(filters.maxRent !== undefined ? { lte: filters.maxRent } : {}),
      },
    });
  }

  if (filters.availableBy) {
    const parsedDate = parseCalendarDate(filters.availableBy);
    if (parsedDate) {
      andConditions.push({
        availableFrom: { lte: parsedDate },
      });
    }
  }

  const where: Prisma.ListingWhereInput = { AND: andConditions };

  const totalCount = await prisma.listing.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalCount / LISTINGS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, filters.page), totalPages);
  const skip = (currentPage - 1) * LISTINGS_PER_PAGE;

  const items = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: LISTINGS_PER_PAGE,
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      area: true,
      rent: true,
      deposit: true,
      roomType: true,
      availableFrom: true,
      genderPreference: true,
      tags: true,
      photos: true,
      createdAt: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  return {
    items,
    totalCount,
    totalPages,
    currentPage,
  };
}

export const getHeroShowcaseSummary = cache(async function getHeroShowcaseSummary() {
  if (!isDatabaseConfigured()) {
    return { activeCount: 0, previewListings: [] as FeedListingItem[] };
  }

  const where: Prisma.ListingWhereInput = {
    status: "ACTIVE",
    user: { banned: false },
  };

  const [activeCount, previewListings] = await Promise.all([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        id: true,
        type: true,
        title: true,
        description: true,
        area: true,
        rent: true,
        deposit: true,
        roomType: true,
        availableFrom: true,
        genderPreference: true,
        tags: true,
        photos: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    }),
  ]);

  return { activeCount, previewListings };
});

export const getPublicListingForMetadata = cache(async function getPublicListingForMetadata(
  id: string
) {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      area: true,
      rent: true,
      roomType: true,
      availableFrom: true,
      genderPreference: true,
      tags: true,
      photos: true,
      status: true,
      updatedAt: true,
      user: {
        select: { banned: true },
      },
    },
  });

  if (!listing || listing.user.banned) {
    return null;
  }

  return listing;
});

export async function getListingDetailForViewer(
  id: string,
  viewer: { id: string; role: UserRole } | null
): Promise<PublicListingDetail | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const row = await prisma.listing.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      type: true,
      title: true,
      description: true,
      area: true,
      rent: true,
      deposit: true,
      roomType: true,
      availableFrom: true,
      genderPreference: true,
      tags: true,
      photos: true,
      status: true,
      reportCount: true,
      createdAt: true,
      updatedAt: true,
      whatsapp: true,
      telegram: true,
      instagram: true,
      linkedin: true,
      xHandle: true,
      user: {
        select: {
          id: true,
          name: true,
          image: true,
          banned: true,
        },
      },
    },
  });

  if (!row || row.user.banned) {
    return null;
  }

  const isOwnerOrAdmin =
    viewer !== null && (viewer.id === row.userId || viewer.role === "ADMIN");

  if (row.status === "HIDDEN" && !isOwnerOrAdmin) {
    return null;
  }

  return {
    id: row.id,
    userId: row.userId,
    type: row.type,
    title: row.title,
    description: row.description,
    area: row.area,
    rent: row.rent,
    deposit: row.deposit,
    roomType: row.roomType,
    availableFrom: row.availableFrom,
    genderPreference: row.genderPreference,
    tags: row.tags,
    photos: row.photos,
    status: row.status,
    reportCount: row.reportCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    hasWhatsapp: Boolean(row.whatsapp),
    hasTelegram: Boolean(row.telegram),
    hasInstagram: row.type === "SEEKING" && Boolean(row.instagram),
    hasLinkedin: row.type === "SEEKING" && Boolean(row.linkedin),
    hasX: row.type === "SEEKING" && Boolean(row.xHandle),
    user: {
      id: row.user.id,
      name: row.user.name,
      image: row.user.image,
    },
  };
}

export interface RevealedListingContact {
  whatsapp: string | null;
  telegram: string | null;
  instagram: string | null;
  linkedin: string | null;
  xHandle: string | null;
  isFilled: boolean;
}

export async function getListingContactForViewer(
  listingId: string,
  viewerId: string | null
): Promise<RevealedListingContact | null> {
  if (!viewerId || !isDatabaseConfigured()) {
    return null;
  }

  const row = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      type: true,
      whatsapp: true,
      telegram: true,
      instagram: true,
      linkedin: true,
      xHandle: true,
      status: true,
      user: { select: { banned: true } },
    },
  });

  if (!row || row.user.banned) {
    return null;
  }

  const isFilled = row.status === "FILLED";
  const showSocials = !isFilled && row.type === "SEEKING";
  return {
    whatsapp: isFilled ? null : row.whatsapp,
    telegram: isFilled ? null : row.telegram,
    instagram: showSocials ? row.instagram : null,
    linkedin: showSocials ? row.linkedin : null,
    xHandle: showSocials ? row.xHandle : null,
    isFilled,
  };
}

export async function hasUserReportedListing(
  listingId: string,
  userId: string | null
): Promise<boolean> {
  if (!userId || !isDatabaseConfigured()) {
    return false;
  }

  const existing = await prisma.report.findUnique({
    where: {
      listingId_reporterId: {
        listingId,
        reporterId: userId,
      },
    },
    select: { id: true },
  });

  return Boolean(existing);
}

export async function getListingForEdit(id: string, userId: string) {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      type: true,
      title: true,
      description: true,
      area: true,
      rent: true,
      deposit: true,
      roomType: true,
      availableFrom: true,
      genderPreference: true,
      tags: true,
      photos: true,
      whatsapp: true,
      telegram: true,
      instagram: true,
      linkedin: true,
      xHandle: true,
      status: true,
    },
  });

  if (!listing || listing.userId !== userId) {
    return null;
  }

  return listing;
}

export interface AdminModerationListing {
  id: string;
  title: string;
  area: string;
  rent: number;
  type: ListingType;
  roomType: RoomType;
  status: ListingStatus;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: UserRole;
    banned: boolean;
    bannedAt: Date | null;
  };
  reports: Array<{
    id: string;
    reason: string;
    createdAt: Date;
    reporter: {
      name: string | null;
      email: string;
    };
  }>;
}

export interface AdminBannedUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  bannedAt: Date | null;
  _count: {
    listings: number;
  };
}

export interface AdminModerationData {
  flaggedListings: AdminModerationListing[];
  bannedUsers: AdminBannedUser[];
}

export async function getAdminModerationData(): Promise<AdminModerationData> {
  if (!isDatabaseConfigured()) {
    return { flaggedListings: [], bannedUsers: [] };
  }

  const [flaggedListings, bannedUsers] = await Promise.all([
    prisma.listing.findMany({
      where: {
        OR: [{ status: "HIDDEN" }, { reportCount: { gt: 0 } }],
      },
      orderBy: [{ reportCount: "desc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        title: true,
        area: true,
        rent: true,
        type: true,
        roomType: true,
        status: true,
        reportCount: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            banned: true,
            bannedAt: true,
          },
        },
        reports: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            reason: true,
            createdAt: true,
            reporter: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    }),
    prisma.user.findMany({
      where: { banned: true },
      orderBy: { bannedAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bannedAt: true,
        _count: {
          select: { listings: true },
        },
      },
    }),
  ]);

  return { flaggedListings, bannedUsers };
}

export async function getListingsForSitemap(limit = 5000) {
  if (!isDatabaseConfigured()) {
    return [];
  }

  return prisma.listing.findMany({
    where: {
      status: "ACTIVE",
      user: { banned: false },
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
    select: {
      id: true,
      updatedAt: true,
    },
  });
}
