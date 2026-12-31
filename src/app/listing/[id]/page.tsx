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
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth-utils";
import {
  APP_NAME,
  CREATOR_HANDLE,
  LISTING_DISCLAIMER,
} from "@/lib/constants";
import { isGoogleAuthConfigured } from "@/lib/env";
import { getSiteUrl } from "@/lib/seo";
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
import { ShareListingActions } from "@/components/share-listing-actions";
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
  const amountLabel =
    listing.type === "SEEKING"
      ? `₹${formatInr(listing.rent)}/mo budget`
      : `₹${formatInr(listing.rent)}/mo`;
  const title = `${amountLabel} · ${roomLabel} in ${listing.area}`;
  const cleanDescription = listing.description.replace(/\s+/g, " ").trim();
  const excerpt =
    cleanDescription.length > 130
      ? `${cleanDescription.slice(0, 129).trimEnd()}…`
      : cleanDescription;
  const description = `${typeLabel} in ${listing.area}, Bangalore — ${listing.title}. ${excerpt}`;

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
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${APP_NAME}`,
      description,
      creator: CREATOR_HANDLE,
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
  const siteUrl = getSiteUrl();
  const shareInput = {
    id: listing.id,
    title: listing.title,
    type: listing.type,
    area: listing.area,
    rent: listing.rent,
    roomType: listing.roomType,
  };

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
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Bangalore feed</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {listing.status !== "HIDDEN" ? (
            <ShareListingActions
              listing={shareInput}
              siteUrl={siteUrl}
              variant="dropdown"
            />
          ) : null}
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
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm font-medium text-emerald-700 dark:text-emerald-300"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Your listing is live! Share it on X and WhatsApp to reach Bangalore
              flat hunters faster.
            </span>
          </div>
          <ShareListingActions
            listing={shareInput}
            siteUrl={siteUrl}
            variant="inline"
          />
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6">
          <ListingGallery
            photos={listing.photos}
            title={listing.title}
            area={listing.area}
            listingType={listing.type}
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

            <h1 className="break-words text-xl font-bold tracking-tight sm:text-3xl">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <MapPin className="size-3.5 text-primary sm:size-4" />
                {listing.area}, Bangalore
              </span>
              <span>Posted {formatPostedDate(listing.createdAt)}</span>
            </div>
          </div>

          <Card>
            <CardContent className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-4">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {listing.type === "SEEKING"
                    ? "Monthly Budget"
                    : "Monthly Rent"}
                </span>
                <span className="break-words text-base font-bold sm:text-lg">
                  ₹{formatInr(listing.rent)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {listing.type === "SEEKING" ? "Max Deposit" : "Deposit"}
                </span>
                <span className="break-words text-base font-bold sm:text-lg">
                  {listing.deposit > 0
                    ? `₹${formatInr(listing.deposit)}`
                    : "None"}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  Room Type
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium sm:text-sm">
                  <BedDouble className="size-3.5 shrink-0 text-primary sm:size-4" />
                  {listing.roomType === "PRIVATE" ? "Private" : "Shared"}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {listing.type === "SEEKING"
                    ? "Move-in From"
                    : "Available From"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium sm:text-sm">
                  <Calendar className="size-3.5 shrink-0 text-primary sm:size-4" />
                  {formatCalendarDateDisplay(listing.availableFrom)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-[15px] sm:text-base">
                About this place / flatmate
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="break-words text-[13px] leading-relaxed whitespace-pre-line text-foreground/90 sm:text-sm">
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
            className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground sm:p-3.5 sm:text-sm"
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
            listingType={listing.type}
            area={listing.area}
            status={listing.status}
            hasWhatsapp={listing.hasWhatsapp}
            hasTelegram={listing.hasTelegram}
            hasInstagram={listing.hasInstagram}
            hasLinkedin={listing.hasLinkedin}
            hasX={listing.hasX}
            revealedContact={revealedContact}
            isSignedIn={viewer !== null}
            isGoogleConfigured={isGoogleConfigured}
          />

          {listing.status !== "HIDDEN" ? (
            <ShareListingActions
              listing={shareInput}
              siteUrl={siteUrl}
              variant="card"
            />
          ) : null}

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
