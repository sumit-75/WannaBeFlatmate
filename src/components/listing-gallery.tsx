"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Home,
  UserSearch,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ListingType } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [loadedUrls, setLoadedUrls] = React.useState<Record<string, boolean>>(
    {}
  );
  const [fullLoadedUrls, setFullLoadedUrls] = React.useState<
    Record<string, boolean>
  >({});
  const touchStartXRef = React.useRef<number | null>(null);

  const showPrevious = React.useCallback(() => {
    if (photos.length <= 1) {
      return;
    }
    setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const showNext = React.useCallback(() => {
    if (photos.length <= 1) {
      return;
    }
    setSelectedIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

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
  const isFullLoaded = Boolean(fullLoadedUrls[activePhoto]);
  const hasMultiplePhotos = photos.length > 1;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiplePhotos) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiplePhotos || touchStartXRef.current === null) {
      touchStartXRef.current = null;
      return;
    }
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (deltaX > 50) {
      showPrevious();
    } else if (deltaX < -50) {
      showNext();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={`View photo ${selectedIndex + 1} full size`}
        className="group relative aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-xl border bg-muted text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-[16/9]"
      >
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
            "relative z-10 object-cover transition-[opacity,transform] duration-200 group-hover:scale-[1.01]",
            isMainLoaded ? "opacity-100" : "opacity-0"
          )}
        />
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white shadow-xs">
          <Expand className="size-3" aria-hidden="true" />
          <span>Full size</span>
        </span>
      </button>

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          showCloseButton={false}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="h-dvh w-screen max-w-none flex flex-col items-center justify-center rounded-none border-0 bg-black/92 p-0 text-white shadow-none ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">
            {title} — photo {selectedIndex + 1} of {photos.length}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Full-size image viewer for {area}. Tap outside or press Escape to
            close{hasMultiplePhotos ? ", or swipe left and right to browse photos." : "."}
          </DialogDescription>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-3 sm:p-4">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
              {selectedIndex + 1} / {photos.length}
            </span>
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close full-size image"
                className="pointer-events-auto size-9 rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>

          <div
            className="relative flex h-full w-full items-center justify-center p-4 pt-16 pb-16 sm:p-10 sm:pt-16 sm:pb-16"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setLightboxOpen(false);
              }
            }}
          >
            <div className="relative h-full w-full">
              {!isFullLoaded ? (
                <Skeleton className="absolute inset-0 m-auto h-56 w-56 rounded-xl bg-white/10" />
              ) : null}
              <Image
                key={activePhoto}
                src={activePhoto}
                alt={`${title} full-size photo ${selectedIndex + 1} in ${area}`}
                fill
                quality={100}
                sizes="100vw"
                onClick={(event) => event.stopPropagation()}
                onLoad={() =>
                  setFullLoadedUrls((prev) =>
                    prev[activePhoto] ? prev : { ...prev, [activePhoto]: true }
                  )
                }
                className={cn(
                  "object-contain transition-opacity duration-150",
                  isFullLoaded ? "opacity-100" : "opacity-0"
                )}
              />
            </div>

            {hasMultiplePhotos ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={showPrevious}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-2.5 z-30 size-10 -translate-y-1/2 rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white sm:left-4"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-2.5 z-30 size-10 -translate-y-1/2 rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white sm:right-4"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
              </>
            ) : null}
          </div>

          {hasMultiplePhotos ? (
            <div className="pointer-events-auto absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
              {photos.map((photoUrl, idx) => (
                <button
                  key={photoUrl}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`Jump to photo ${idx + 1}`}
                  aria-current={idx === selectedIndex ? "true" : undefined}
                  className={cn(
                    "size-2 rounded-full transition-colors",
                    idx === selectedIndex
                      ? "bg-white"
                      : "bg-white/40 hover:bg-white/70"
                  )}
                />
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {hasMultiplePhotos ? (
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
