import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  EyeOff,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth-utils";
import { APP_NAME, LISTING_DISCLAIMER } from "@/lib/constants";
import { isGoogleAuthConfigured } from "@/lib/env";
import {
  formatCalendarDateDisplay,
  formatGenderLabel,
  formatInr,
  formatListingTypeLabel,
  formatListingTypeShort,
  formatPostedDate,
  formatRoomTypeLabel,
  getUserInitials,
} from "@/lib/format";
import {
  getListingContactForViewer,
  getListingDetailForViewer,
  getPublicListingForMetadata,
  hasUserReportedListing,
} from "@/lib/listings-queries";
import { ContactRevealCard } from "@/components/contact-reveal-card";
import { ListingDetailSkeleton } from "@/components/feed-skeletons";
import { ListingGallery } from "@/components/listing-gallery";
import { OwnerListingActions } from "@/components/owner-listing-actions";
import { ReportListingDialog } from "@/components/report-listing-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export async function generateMetadata({
  params,
}: PageProps<"/listing/[id]">): Promise<Metadata> {
  const { id } = await params;
  const listing = await getPublicListingForMetadata(id);

  if (!listing) {
    return {
      title: "Listing not found",
      robots: { index: false, follow: false },
    };
  }

  const roomLabel = formatRoomTypeLabel(listing.roomType);
  const typeLabel = formatListingTypeShort(listing.type);
  const title = `₹${formatInr(listing.rent)}/mo · ${roomLabel} in ${listing.area}`;
  const description = `${typeLabel} in ${listing.area}, Bangalore — ${listing.title}. ${listing.description.slice(0, 130)}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/listing/${listing.id}`,
    },
    ...(listing.status === "HIDDEN"
      ? { robots: { index: false, follow: false } }
      : {}),
    openGraph: {
      title: `${title} | ${APP_NAME}`,
      description,
      type: "article",
      url: `/listing/${listing.id}`,
      ...(listing.photos[0]
        ? {
            images: [
              {
                url: listing.photos[0],
                alt: listing.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${APP_NAME}`,
      description,
    },
  };
}

async function ListingDetailContent({
  params,
  searchParams,
}: Pick<PageProps<"/listing/[id]">, "params" | "searchParams">) {
  const [{ id }, resolvedSearch, viewer] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);

  const listing = await getListingDetailForViewer(
    id,
    viewer ? { id: viewer.id, role: viewer.role } : null
  );

  if (!listing) {
    notFound();
  }

  const isOwner = viewer !== null && viewer.id === listing.userId;
  const isGoogleConfigured = isGoogleAuthConfigured();

  const [revealedContact, alreadyReported] = await Promise.all([
    viewer ? getListingContactForViewer(listing.id, viewer.id) : null,
    viewer && !isOwner
      ? hasUserReportedListing(listing.id, viewer.id)
      : false,
  ]);

  const justPublished = resolvedSearch.published === "1";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/">
            <ArrowLeft className="size-4" />
            <span>Back to Bangalore feed</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled title="Coming in Phase 8">
            <Share2 className="size-4" />
            <span>Share</span>
          </Button>
          <ReportListingDialog
            listingId={listing.id}
            isSignedIn={viewer !== null}
            isOwner={isOwner}
            alreadyReported={alreadyReported}
            isGoogleConfigured={isGoogleConfigured}
          />
        </div>
      </div>

      {justPublished ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm font-medium text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            Your listing is live! Bookmark or share this link on X and WhatsApp.
          </span>
        </div>
      ) : null}

      {listing.status === "FILLED" ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border bg-muted/60 p-3.5 text-sm font-medium"
        >
          <CheckCircle2 className="size-4 shrink-0 text-primary" />
          <span>
            This listing is marked as FILLED and has been removed from the
            default feed.
          </span>
        </div>
      ) : null}

      {listing.status === "HIDDEN" ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm font-medium text-destructive"
        >
          <EyeOff className="size-4 shrink-0" />
          <span>
            This listing is currently HIDDEN ({listing.reportCount} reports) and
            only visible to you and moderators.
          </span>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <ListingGallery
            photos={listing.photos}
            title={listing.title}
            area={listing.area}
          />

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={listing.type === "OFFERING" ? "default" : "secondary"}
              >
                {formatListingTypeLabel(listing.type)}
              </Badge>
              <Badge variant="outline">
                {formatRoomTypeLabel(listing.roomType)}
              </Badge>
              <Badge variant="outline">
                {formatGenderLabel(listing.genderPreference)}
              </Badge>
              {listing.status !== "ACTIVE" ? (
                <Badge
                  variant={
                    listing.status === "FILLED" ? "secondary" : "destructive"
                  }
                >
                  {listing.status}
                </Badge>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <MapPin className="size-4 text-primary" />
                {listing.area}, Bangalore
              </span>
              <span>Posted {formatPostedDate(listing.createdAt)}</span>
            </div>
          </div>

          <Card>
            <CardContent className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  Monthly Rent
                </span>
                <span className="text-lg font-bold">
                  ₹{formatInr(listing.rent)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Deposit</span>
                <span className="text-lg font-bold">
                  {listing.deposit > 0
                    ? `₹${formatInr(listing.deposit)}`
                    : "None"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Room Type</span>
                <span className="inline-flex items-center gap-1 text-sm font-medium">
                  <BedDouble className="size-4 text-primary" />
                  {listing.roomType === "PRIVATE" ? "Private" : "Shared"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  Available From
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-medium">
                  <Calendar className="size-4 text-primary" />
                  {formatCalendarDateDisplay(listing.availableFrom)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                About this place / flatmate
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                {listing.description}
              </p>

              {listing.tags.length > 0 ? (
                <>
                  <Separator />
                  <div className="flex flex-wrap gap-1.5">
                    {listing.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          <div
            role="note"
            className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-foreground"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{LISTING_DISCLAIMER}</span>
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          {isOwner ? (
            <Card className="border-primary/30 bg-primary/[0.03]">
              <CardHeader>
                <CardTitle className="text-base">Your listing</CardTitle>
                <CardDescription>
                  Mark this as filled once you find a flatmate so it drops out
                  of the public feed.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <OwnerListingActions
                  listingId={listing.id}
                  status={listing.status}
                  className="w-full justify-center"
                />
                <Button asChild variant="ghost" size="sm" className="w-full">
                  <Link href="/my-listings">Manage in My Listings</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          <ContactRevealCard
            listingId={listing.id}
            listingTitle={listing.title}
            area={listing.area}
            status={listing.status}
            hasWhatsapp={listing.hasWhatsapp}
            hasTelegram={listing.hasTelegram}
            revealedContact={revealedContact}
            isSignedIn={viewer !== null}
            isGoogleConfigured={isGoogleConfigured}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Posted by
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Avatar>
                <AvatarImage
                  src={listing.user.image ?? undefined}
                  alt={listing.user.name ?? "Listing poster"}
                />
                <AvatarFallback>
                  {getUserInitials(listing.user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">
                  {listing.user.name ?? "Bangalore Flatmate"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="size-3" />
                  {formatGenderLabel(listing.genderPreference)}
                </span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default function ListingDetailPage(props: PageProps<"/listing/[id]">) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense fallback={<ListingDetailSkeleton />}>
        <ListingDetailContent
          params={props.params}
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
