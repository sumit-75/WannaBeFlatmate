"use client";

import * as React from "react";
import Image from "next/image";
import { Home, UserSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ListingType } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface ListingGalleryProps {
  photos: string[];
  title: string;
  area: string;
  listingType?: ListingType;
}

export function ListingGallery({
  photos,
  title,
  area,
  listingType = "OFFERING",
}: ListingGalleryProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [loadedUrls, setLoadedUrls] = React.useState<Record<string, boolean>>(
    {}
  );

  if (photos.length === 0) {
    if (listingType === "SEEKING") {
      return (
        <div className="flex items-center gap-3.5 rounded-xl border bg-gradient-to-br from-primary/10 via-muted/70 to-accent/30 p-4 sm:p-5">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background/90 text-primary shadow-xs">
            <UserSearch className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm font-medium text-foreground">
              Looking for a flatmate / room in {area}
            </p>
            <p className="text-xs text-muted-foreground">
              Check the contact card to reveal WhatsApp, Telegram, or linked
              social profiles.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-xl border bg-gradient-to-br from-primary/10 via-muted to-accent/30 p-6 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-background/90 text-primary shadow-xs">
          <Home className="size-6" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-foreground">
          No photos uploaded for this listing
        </p>
        <p className="text-xs text-muted-foreground">{area}, Bangalore</p>
      </div>
    );
  }

  const activePhoto = photos[selectedIndex] ?? photos[0]!;
  const isMainLoaded = Boolean(loadedUrls[activePhoto]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-muted sm:aspect-[16/9]">
        {!isMainLoaded ? (
          <Skeleton className="absolute inset-0 size-full rounded-none" />
        ) : null}
        <Image
          src={activePhoto}
          alt={`${title} photo ${selectedIndex + 1} in ${area}`}
          fill
          preload
          fetchPriority="high"
          sizes="(max-width: 1024px) 100vw, 720px"
          onLoad={() =>
            setLoadedUrls((prev) =>
              prev[activePhoto] ? prev : { ...prev, [activePhoto]: true }
            )
          }
          className={cn(
            "relative z-10 object-cover transition-opacity duration-200",
            isMainLoaded ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      {photos.length > 1 ? (
        <div
          role="group"
          aria-label="Listing photo thumbnails"
          className="grid grid-cols-3 gap-2.5 sm:max-w-md"
        >
          {photos.map((photoUrl, idx) => {
            const isSelected = idx === selectedIndex;
            const isThumbLoaded = Boolean(loadedUrls[photoUrl]);
            return (
              <button
                key={photoUrl}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View photo ${idx + 1} of ${photos.length}`}
                aria-current={isSelected ? "true" : undefined}
                className={cn(
                  "relative aspect-[4/3] cursor-pointer overflow-hidden rounded-lg border bg-muted transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isSelected
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "opacity-75 hover:opacity-100"
                )}
              >
                {!isThumbLoaded ? (
                  <Skeleton className="absolute inset-0 size-full rounded-none" />
                ) : null}
                <Image
                  src={photoUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="150px"
                  onLoad={() =>
                    setLoadedUrls((prev) =>
                      prev[photoUrl] ? prev : { ...prev, [photoUrl]: true }
                    )
                  }
                  className="relative z-10 object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
