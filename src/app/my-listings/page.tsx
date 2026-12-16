import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  PlusCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import { getUserListings } from "@/lib/listings-queries";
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

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN").format(amount);
}

function formatUtcDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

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
            <span>
              Listing published live! (ID:{" "}
              <code className="font-mono text-xs">{createdId}</code>)
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            Single listing view &amp; public feed arrive in Phase 5.
          </span>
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
                <div className="relative aspect-[16/9] w-full bg-muted">
                  <Image
                    src={listing.photos[0]}
                    alt={listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={
                        listing.type === "OFFERING" ? "default" : "secondary"
                      }
                    >
                      {listing.type === "OFFERING"
                        ? "Have room/flat"
                        : "Need room/flatmate"}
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
                <CardTitle className="line-clamp-1">{listing.title}</CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {listing.area}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    From {formatUtcDate(listing.availableFrom)}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold">
                    ₹{formatInr(listing.rent)}
                    <span className="text-xs font-normal text-muted-foreground">
                      /mo
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    · Deposit ₹{formatInr(listing.deposit)}
                  </span>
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
                <p className="text-xs text-muted-foreground">
                  Edit, delete, and mark-as-filled controls will be wired in
                  Phase 7.
                </p>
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
