import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Calendar,
  Camera,
  Home,
  MapPin,
  Users,
} from "lucide-react";
import {
  formatCalendarDateDisplay,
  formatCompactInr,
  formatGenderLabel,
  formatInr,
  formatListingTypeShort,
  formatRoomTypeLabel,
} from "@/lib/format";
import type { FeedListingItem } from "@/lib/listings-queries";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface ListingCardProps {
  listing: FeedListingItem;
  index: number;
}

export function ListingCard({ listing, index }: ListingCardProps) {
  const isSeeking = listing.type === "SEEKING";
  const coverPhoto = isSeeking ? undefined : listing.photos[0];
  const isPriorityCard = index < 2;
  const maxTags = isSeeking ? 5 : 3;
  const visibleTags = listing.tags.slice(0, maxTags);
  const extraTagCount = Math.max(0, listing.tags.length - visibleTags.length);

  return (
    <Link
      href={`/listing/${listing.id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 py-0 contain-[layout_style_paint] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:ring-primary/40">
        {!isSeeking ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-xl bg-muted">
            {coverPhoto ? (
              <Image
                src={coverPhoto}
                alt={`${listing.title} in ${listing.area}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                loading={isPriorityCard ? "eager" : "lazy"}
                fetchPriority={isPriorityCard ? "high" : undefined}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 via-muted to-accent/40 p-4 text-center">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-background/80 text-primary shadow-xs">
                  <Home className="size-5" />
                </span>
                <span className="line-clamp-1 text-xs font-medium text-muted-foreground">
                  {listing.area} · {formatRoomTypeLabel(listing.roomType)}
                </span>
              </div>
            )}

            <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
              <Badge variant="default" className="shadow-xs">
                {formatListingTypeShort(listing.type)}
              </Badge>
              {listing.photos.length > 1 ? (
                <Badge
                  variant="secondary"
                  className="bg-background/95 text-foreground"
                >
                  <Camera className="size-3" />
                  <span>{listing.photos.length}</span>
                </Badge>
              ) : null}
            </div>
          </div>
        ) : null}

        <CardContent
          className={cn(
            "flex flex-1 flex-col gap-3",
            isSeeking ? "p-4 sm:p-5" : "p-4"
          )}
        >
          {isSeeking ? (
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">
                {formatListingTypeShort(listing.type)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {listing.deposit > 0
                  ? `Max deposit ${formatCompactInr(listing.deposit)}`
                  : "Zero deposit"}
              </span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <p
              className={cn(
                "font-bold tracking-tight",
                isSeeking ? "text-lg sm:text-xl" : "text-base sm:text-lg"
              )}
            >
              ₹{formatInr(listing.rent)}
              <span className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                {isSeeking ? "/mo budget" : "/mo"}
              </span>
            </p>
            {!isSeeking ? (
              <span className="text-[11px] text-muted-foreground sm:text-xs">
                {listing.deposit > 0
                  ? `Deposit ${formatCompactInr(listing.deposit)}`
                  : "Zero deposit"}
              </span>
            ) : null}
          </div>

          <h2 className="line-clamp-2 break-words text-[14px] leading-snug font-semibold tracking-tight group-hover:text-primary sm:text-base">
            {listing.title}
          </h2>

          {isSeeking ? (
            <p className="line-clamp-4 break-words text-[12.5px] leading-relaxed text-muted-foreground sm:text-sm">
              {listing.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground sm:gap-x-3 sm:gap-y-1.5 sm:text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <MapPin className="size-3.5 text-primary" />
              {listing.area}
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble className="size-3.5" />
              {listing.roomType === "PRIVATE" ? "Private" : "Shared"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="size-3.5" />
              {formatGenderLabel(listing.genderPreference)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" />
              {formatCalendarDateDisplay(listing.availableFrom)}
            </span>
          </div>

          {visibleTags.length > 0 ? (
            <div
              className={cn(
                "mt-auto flex flex-wrap gap-1.5",
                isSeeking ? "border-t border-border/60 pt-3" : "pt-1"
              )}
            >
              {visibleTags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-[11px]">
                  {tag}
                </Badge>
              ))}
              {extraTagCount > 0 ? (
                <Badge variant="ghost" className="text-[11px]">
                  +{extraTagCount}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
