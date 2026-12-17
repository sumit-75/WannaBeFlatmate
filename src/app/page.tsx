import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle, SearchX } from "lucide-react";
import { APP_NAME, APP_TAGLINE, LISTING_DISCLAIMER } from "@/lib/constants";
import { getPublicFeedListings } from "@/lib/listings-queries";
import {
  buildFeedUrl,
  countActiveFilters,
  DEFAULT_FEED_FILTERS,
  parseFeedSearchParams,
} from "@/lib/validations/feed";
import { FeedFiltersBar } from "@/components/feed-filters";
import { FeedPagination } from "@/components/feed-pagination";
import { FeedSectionSkeleton } from "@/components/feed-skeletons";
import { ListingCard } from "@/components/listing-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: {
    absolute: `${APP_NAME} — Bangalore Flatmates & Rooms`,
  },
  description: APP_TAGLINE,
  keywords: [
    "Bangalore flatmates",
    "rooms in Bangalore",
    "flatmate finder Bangalore",
    "Koramangala flatmate",
    "Indiranagar flatmate",
    "HSR Layout room",
    "Whitefield flatmate",
    "wannabeflatmate",
  ],
  alternates: {
    canonical: "/",
  },
};

async function FeedSection({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const rawParams = await searchParams;
  const filters = parseFeedSearchParams(rawParams);
  const { items, totalCount, totalPages, currentPage } =
    await getPublicFeedListings(filters);
  const activeFilterCount = countActiveFilters(filters);

  return (
    <div className="flex flex-col gap-6">
      <FeedFiltersBar key={JSON.stringify(filters)} filters={filters} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>
          {totalCount === 0
            ? "No active listings found"
            : `Showing ${items.length} of ${totalCount} active listing${totalCount === 1 ? "" : "s"}`}
          {totalPages > 1 ? ` · Page ${currentPage} of ${totalPages}` : ""}
        </p>
        <p className="text-xs">{LISTING_DISCLAIMER}</p>
      </div>

      {items.length === 0 ? (
        <Card className="py-6 text-center">
          <CardHeader className="items-center">
            <span className="mb-1 inline-flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <SearchX className="size-5" />
            </span>
            <CardTitle>
              {activeFilterCount > 0
                ? "No listings match those filters"
                : "No listings yet in Bangalore"}
            </CardTitle>
            <CardDescription className="max-w-md">
              {activeFilterCount > 0
                ? "Try widening your budget range, clearing the locality filter, or checking another room type."
                : "Be the first to share a room or flatmate search — free, instant, and easy to share on X and WhatsApp."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap justify-center gap-2">
            {activeFilterCount > 0 ? (
              <Button asChild variant="outline" size="sm">
                <Link href={buildFeedUrl(DEFAULT_FEED_FILTERS)}>
                  Clear all filters
                </Link>
              </Button>
            ) : null}
            <Button asChild size="sm">
              <Link href="/new">
                <PlusCircle className="size-4" />
                Post a listing
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))}
          </div>

          <FeedPagination
            filters={filters}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </>
      )}
    </div>
  );
}

export default function HomePage(props: PageProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">All of Bangalore</Badge>
            <Badge variant="outline">100% Free · Zero Brokers</Badge>
          </div>
          <h1 className="max-w-2xl text-[clamp(1.65rem,1.25rem+1.6vw,2.35rem)] leading-tight font-bold tracking-tight">
            Find your Bangalore flatmate without broker spam.
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
            {APP_TAGLINE}
          </p>
        </div>

        <Button asChild className="w-full shrink-0 sm:w-auto">
          <Link href="/new">
            <PlusCircle className="size-4" />
            Post a listing
          </Link>
        </Button>
      </section>

      <Suspense fallback={<FeedSectionSkeleton />}>
        <FeedSection searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
