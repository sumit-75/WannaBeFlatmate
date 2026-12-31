import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  MapPin,
  Pencil,
  PlusCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import { MAX_ACTIVE_LISTINGS_PER_USER } from "@/lib/constants";
import {
  formatCalendarDateDisplay,
  formatInr,
  formatListingTypeShort,
} from "@/lib/format";
import { getUserListings } from "@/lib/listings-queries";
import { DeleteListingDialog } from "@/components/delete-listing-dialog";
import { MyListingsSkeleton } from "@/components/feed-skeletons";
import { OwnerListingActions } from "@/components/owner-listing-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "My Listings",
  robots: { index: false, follow: false },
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
  const activeCount = listings.filter((item) => item.status === "ACTIVE").length;
  const filledCount = listings.filter((item) => item.status === "FILLED").length;
  const hiddenCount = listings.filter((item) => item.status === "HIDDEN").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-2xl font-normal tracking-tight sm:text-4xl">
            My listings
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="secondary">
              Active: {activeCount}/{MAX_ACTIVE_LISTINGS_PER_USER}
            </Badge>
            <Badge variant="outline">Filled: {filledCount}</Badge>
            {hiddenCount > 0 ? (
              <Badge variant="destructive">Hidden: {hiddenCount}</Badge>
            ) : null}
          </div>
        </div>

        <Button asChild size="sm" className="self-start sm:self-auto">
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
            <Card key={listing.id} className="flex flex-col overflow-hidden">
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
                <CardTitle className="line-clamp-1 break-words">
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

              <CardContent className="flex flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-base font-bold sm:text-lg">
                      ₹{formatInr(listing.rent)}
                      <span className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                        {listing.type === "SEEKING" ? "/mo budget" : "/mo"}
                      </span>
                    </span>
                    <span className="text-[11px] text-muted-foreground sm:text-xs">
                      · {listing.type === "SEEKING" ? "Max deposit" : "Deposit"}{" "}
                      ₹{formatInr(listing.deposit)}
                    </span>
                  </div>
                  <Button asChild size="xs" variant="ghost" className="shrink-0">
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

                {listing.status === "HIDDEN" ? (
                  <div className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
                    <EyeOff className="size-3.5 shrink-0" />
                    <span>
                      Hidden ({listing.reportCount} report
                      {listing.reportCount === 1 ? "" : "s"}) — awaiting admin
                      review
                    </span>
                  </div>
                ) : null}
              </CardContent>

              <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <OwnerListingActions
                    listingId={listing.id}
                    status={listing.status}
                    size="xs"
                  />
                  <Button asChild size="xs" variant="outline">
                    <Link href={`/my-listings/${listing.id}/edit`}>
                      <Pencil className="size-3" />
                      <span>Edit</span>
                    </Link>
                  </Button>
                </div>
                <DeleteListingDialog
                  listingId={listing.id}
                  listingTitle={listing.title}
                  size="xs"
                />
              </CardFooter>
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
      <Suspense fallback={<MyListingsSkeleton />}>
        <MyListingsContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
