"use client";

import * as React from "react";
import Image from "next/image";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface ListingGalleryProps {
  photos: string[];
  title: string;
  area: string;
}

export function ListingGallery({ photos, title, area }: ListingGalleryProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  if (photos.length === 0) {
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

  const activePhoto = photos[selectedIndex] ?? photos[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-muted sm:aspect-[16/9]">
        <Image
          src={activePhoto}
          alt={`${title} photo ${selectedIndex + 1} in ${area}`}
          fill
          preload
          fetchPriority="high"
          sizes="(max-width: 1024px) 100vw, 720px"
          className="object-cover"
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
                <Image
                  src={photoUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
