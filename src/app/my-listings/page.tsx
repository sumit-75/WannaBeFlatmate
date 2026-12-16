import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  PlusCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import {
  formatCalendarDateDisplay,
  formatInr,
  formatListingTypeShort,
} from "@/lib/format";
import { getUserListings } from "@/lib/listings-queries";
import { OwnerListingActions } from "@/components/owner-listing-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "My Listings",
};

async function MyListingsContent({
  searchParams,
}: Pick<PageProps<"/my-listings">, "searchParams">) {
  const [user, resolvedSearch] = await Promise.all([
    requireUser("/my-listings"),
    searchParams,
  ]);

  const createdId =
    typeof resolvedSearch.created === "string"
      ? resolvedSearch.created
      : null;

  const listings = await getUserListings(user.id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My listings
          </h1>
          <p className="text-sm text-muted-foreground">
            {listings.length} listing{listings.length === 1 ? "" : "s"} posted by{" "}
            {user.name ?? user.email}.
          </p>
        </div>

        <Button asChild size="sm">
          <Link href="/new">
            <PlusCircle className="size-4" />
            Post a listing
          </Link>
        </Button>
      </div>

      {createdId ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm"
        >
          <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>Listing published live!</span>
          </div>
          <Button asChild size="xs" variant="outline">
            <Link href={`/listing/${createdId}`}>View listing</Link>
          </Button>
        </div>
      ) : null}

      {listings.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No listings yet</CardTitle>
            <CardDescription>
              Post a room or flatmate search in under a minute — free and
              instant.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/new">
                <PlusCircle className="size-4" />
                Create your first listing
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((listing) => (
            <Card key={listing.id} className="overflow-hidden">
              {listing.photos[0] ? (
                <Link
                  href={`/listing/${listing.id}`}
                  className="relative block aspect-[16/9] w-full bg-muted"
                >
                  <Image
                    src={listing.photos[0]}
                    alt={listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 480px"
                    className="object-cover"
                  />
                </Link>
              ) : null}
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={
                        listing.type === "OFFERING" ? "default" : "secondary"
                      }
                    >
                      {formatListingTypeShort(listing.type)}
                    </Badge>
                    <Badge variant="outline">
                      {listing.roomType === "PRIVATE" ? "Private" : "Shared"}
                    </Badge>
                  </div>
                  <Badge
                    variant={
                      listing.status === "ACTIVE"
                        ? "secondary"
                        : listing.status === "FILLED"
                          ? "outline"
                          : "destructive"
                    }
                  >
                    {listing.status}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-1">
                  <Link
                    href={`/listing/${listing.id}`}
                    className="hover:text-primary hover:underline"
                  >
                    {listing.title}
                  </Link>
                </CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {listing.area}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    From {formatCalendarDateDisplay(listing.availableFrom)}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="text-lg font-bold">
                      ₹{formatInr(listing.rent)}
                      <span className="text-xs font-normal text-muted-foreground">
                        /mo
                      </span>
                    </span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      · Deposit ₹{formatInr(listing.deposit)}
                    </span>
                  </div>
                  <Button asChild size="xs" variant="ghost">
                    <Link href={`/listing/${listing.id}`}>
                      <span>View</span>
                      <ExternalLink className="size-3" />
                    </Link>
                  </Button>
                </div>
                {listing.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {listing.tags.slice(0, 5).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <OwnerListingActions
                    listingId={listing.id}
                    status={listing.status}
                    size="xs"
                  />
                  <span className="text-xs text-muted-foreground">
                    Edit &amp; delete coming in Phase 7
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyListingsPage(props: PageProps<"/my-listings">) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        }
      >
        <MyListingsContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
