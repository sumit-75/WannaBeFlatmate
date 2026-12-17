import type { MetadataRoute } from "next";
import { getListingsForSitemap } from "@/lib/listings-queries";
import { buildListingAbsoluteUrl, getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const listings = await getListingsForSitemap();

  return [
    {
      url: `${siteUrl}/`,
      lastModified: listings[0]?.updatedAt ?? new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    ...listings.map((listing) => ({
      url: buildListingAbsoluteUrl(listing.id, siteUrl),
      lastModified: listing.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
