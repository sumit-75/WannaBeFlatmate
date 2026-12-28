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
import { FeedHashScroller } from "@/components/browse-feed-link";
import { FeedFiltersBar } from "@/components/feed-filters";
import { FeedPagination } from "@/components/feed-pagination";
import { FeedSectionSkeleton } from "@/components/feed-skeletons";
import {
  FeedResultsContainer,
  FeedTransitionLink,
  FeedTransitionProvider,
} from "@/components/feed-transition";
import { LandingHero } from "@/components/landing-hero";
import { ListingCard } from "@/components/listing-card";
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
    <FeedTransitionProvider>
      <div className="flex flex-col gap-6">
        <FeedFiltersBar key={JSON.stringify(filters)} filters={filters} />

        <FeedResultsContainer>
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
              <CardHeader className="flex flex-col items-center gap-2 text-center">
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <SearchX className="size-5" />
                </span>
                <CardTitle>
                  {activeFilterCount > 0
                    ? "No listings match those filters"
                    : "No listings yet in Bangalore"}
                </CardTitle>
                <CardDescription className="max-w-md text-center">
                  {activeFilterCount > 0
                    ? "Try widening your budget range, clearing the locality filter, or checking another room type."
                    : "Be the first to share a room or flatmate search — free, instant, and easy to share on X and WhatsApp."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap justify-center gap-2">
                {activeFilterCount > 0 ? (
                  <Button asChild variant="outline" size="sm">
                    <FeedTransitionLink
                      href={buildFeedUrl(DEFAULT_FEED_FILTERS)}
                    >
                      Clear all filters
                    </FeedTransitionLink>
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
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    index={index}
                  />
                ))}
              </div>

              <FeedPagination
                filters={filters}
                currentPage={currentPage}
                totalPages={totalPages}
              />
            </>
          )}
        </FeedResultsContainer>
      </div>
    </FeedTransitionProvider>
  );
}

export default function HomePage(props: PageProps<"/">) {
  return (
    <div className="flex w-full flex-col">
      <LandingHero />

      <section
        id="feed"
        className="mx-auto flex w-full max-w-6xl scroll-mt-16 flex-col gap-6 px-4 pt-8 pb-12 sm:pt-10 sm:pb-16"
      >
        <FeedHashScroller />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-normal tracking-tight sm:text-3xl">
              Browse Bangalore listings
            </h2>
            <p className="text-sm text-muted-foreground">
              Filter by intent, Bangalore locality, budget range, room type, or
              move-in date.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Post a listing</span>
            </Link>
          </Button>
        </div>

        <Suspense fallback={<FeedSectionSkeleton />}>
          <FeedSection searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
