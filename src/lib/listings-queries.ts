import "server-only";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";

export interface UserListingQuota {
  activeCount: number;
  dailyCount: number;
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
