import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/constants";
import { getPublicListingForMetadata } from "@/lib/listings-queries";
import { OG_IMAGE_SIZE, OgListingCard } from "@/components/og-card";

export const alt = `Listing preview on ${APP_NAME} — Bangalore flatmates & rooms`;
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function ListingOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListingForMetadata(id);

  if (!listing || listing.status === "HIDDEN") {
    return new Response("Listing not found", { status: 404 });
  }

  return new ImageResponse(
    <OgListingCard
      type={listing.type}
      status={listing.status}
      title={listing.title}
      area={listing.area}
      rent={listing.rent}
      roomType={listing.roomType}
      availableFrom={listing.availableFrom}
      genderPreference={listing.genderPreference}
    />,
    {
      ...size,
    }
  );
}
