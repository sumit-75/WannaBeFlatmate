"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  buildFeedUrl,
  countActiveFilters,
  DEFAULT_FEED_FILTERS,
  type FeedFilters,
} from "@/lib/validations/feed";
import type { GenderPreference, ListingType, RoomType } from "@/types";
import { AreaCombobox } from "@/components/area-combobox";
import { useFeedTransition } from "@/components/feed-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FeedFiltersBarProps {
  filters: FeedFilters;
}

export function FeedFiltersBar({ filters }: FeedFiltersBarProps) {
  const router = useRouter();
  const feedTransition = useFeedTransition();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const prefetchedUrlsRef = React.useRef<Set<string>>(new Set());

  const [optimisticFilters, setOptimisticFilters] = React.useOptimistic<
    FeedFilters,
    Partial<FeedFilters>
  >(filters, (current, patch) => ({
    ...current,
    ...patch,
  }));

  const filterSignature = buildFeedUrl(filters);
  const [prevSignature, setPrevSignature] = React.useState(filterSignature);
  const [searchInput, setSearchInput] = React.useState(filters.q);
  const [areaDraft, setAreaDraft] = React.useState(filters.area);
  const [minRentDraft, setMinRentDraft] = React.useState(
    filters.minRent !== undefined ? String(filters.minRent) : ""
  );
  const [maxRentDraft, setMaxRentDraft] = React.useState(
    filters.maxRent !== undefined ? String(filters.maxRent) : ""
  );
  const [roomTypeDraft, setRoomTypeDraft] = React.useState<RoomType | "ALL">(
    filters.roomType
  );
  const [genderDraft, setGenderDraft] = React.useState<
    GenderPreference | "ALL"
  >(filters.gender);
  const [availableByDraft, setAvailableByDraft] = React.useState(
    filters.availableBy
  );

  // Sync local drafts when server URL filters change without remounting the bar
  if (prevSignature !== filterSignature) {
    setPrevSignature(filterSignature);
    setSearchInput(filters.q);
    setAreaDraft(filters.area);
    setMinRentDraft(
      filters.minRent !== undefined ? String(filters.minRent) : ""
    );
    setMaxRentDraft(
      filters.maxRent !== undefined ? String(filters.maxRent) : ""
    );
    setRoomTypeDraft(filters.roomType);
    setGenderDraft(filters.gender);
    setAvailableByDraft(filters.availableBy);
  }

  const activeCount = countActiveFilters(optimisticFilters);

  const navigateWith = (overrides: Partial<FeedFilters>) => {
    const patch: Partial<FeedFilters> = { ...overrides, page: 1 };
    const nextUrl = buildFeedUrl(filters, patch);
    if (nextUrl === filterSignature) {
      return;
    }
    if (feedTransition) {
      feedTransition.navigateFeed(nextUrl, () => setOptimisticFilters(patch));
      return;
    }
    router.push(nextUrl, { scroll: false });
  };

  const prefetchTypeTab = (nextType: ListingType | "ALL") => {
    if (nextType === filters.type) {
      return;
    }
    const href = buildFeedUrl(filters, { type: nextType, page: 1 });
    if (prefetchedUrlsRef.current.has(href)) {
      return;
    }
    prefetchedUrlsRef.current.add(href);
    router.prefetch(href);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateWith({ q: searchInput.trim() });
  };

  const parseDraftInt = (raw: string): number | undefined => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return undefined;
    return Number(digits);
  };

  const handleApplyDesktopExtra = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateWith({
      area: areaDraft.trim(),
      minRent: parseDraftInt(minRentDraft),
      maxRent: parseDraftInt(maxRentDraft),
      availableBy: availableByDraft,
    });
  };

  const handleApplySheet = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSheetOpen(false);
    navigateWith({
      q: searchInput.trim(),
      area: areaDraft.trim(),
      minRent: parseDraftInt(minRentDraft),
      maxRent: parseDraftInt(maxRentDraft),
      roomType: roomTypeDraft,
      gender: genderDraft,
      availableBy: availableByDraft,
    });
  };

  const handleResetAll = () => {
    setSheetOpen(false);
    const resetUrl = buildFeedUrl(DEFAULT_FEED_FILTERS);
    if (feedTransition) {
      feedTransition.navigateFeed(resetUrl, () =>
        setOptimisticFilters(DEFAULT_FEED_FILTERS)
      );
      return;
    }
    router.push(resetUrl, { scroll: false });
  };

  return (
    <search aria-label="Filter Bangalore flatmate listings" className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={optimisticFilters.type}
          onValueChange={(value) =>
            navigateWith({ type: value as ListingType | "ALL" })
          }
          className="w-full md:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3 md:inline-flex md:w-auto">
            <TabsTrigger
              value="ALL"
              className="whitespace-nowrap text-[12.5px] sm:text-sm"
              onPointerEnter={() => prefetchTypeTab("ALL")}
              onFocus={() => prefetchTypeTab("ALL")}
              onTouchStart={() => prefetchTypeTab("ALL")}
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="OFFERING"
              className="whitespace-nowrap text-[12.5px] sm:text-sm"
              onPointerEnter={() => prefetchTypeTab("OFFERING")}
              onFocus={() => prefetchTypeTab("OFFERING")}
              onTouchStart={() => prefetchTypeTab("OFFERING")}
            >
              Have room
            </TabsTrigger>
            <TabsTrigger
              value="SEEKING"
              className="whitespace-nowrap text-[12.5px] sm:text-sm"
              onPointerEnter={() => prefetchTypeTab("SEEKING")}
              onFocus={() => prefetchTypeTab("SEEKING")}
              onTouchStart={() => prefetchTypeTab("SEEKING")}
            >
              Need room
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-1 flex-col gap-2 md:max-w-2xl md:flex-row md:items-center">
          <div className="flex items-center gap-2 md:shrink-0">
            <AreaCombobox
              allowAll
              allLabel="All areas"
              value={optimisticFilters.area}
              onChange={(nextArea) => {
                setAreaDraft(nextArea);
                navigateWith({ area: nextArea });
              }}
              className="min-w-0 flex-1 text-[12.5px] sm:text-sm md:w-44 md:flex-none"
            />

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className="shrink-0 gap-1.5 text-[12.5px] sm:text-sm md:hidden"
                  aria-label="Open filters"
                >
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                  <span>Filters</span>
                  {activeCount > 0 ? (
                    <Badge className="h-4 min-w-4 px-1 text-[10px]">
                      {activeCount}
                    </Badge>
                  ) : null}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto"
              >
                <SheetHeader className="pr-12">
                  <SheetTitle>Filter listings</SheetTitle>
                  <SheetDescription>
                    Narrow down Bangalore rooms and flatmates.
                  </SheetDescription>
                </SheetHeader>
                <form
                  onSubmit={handleApplySheet}
                  className="flex flex-col gap-4 px-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="mobile-area">Locality</Label>
                    <AreaCombobox
                      id="mobile-area"
                      allowAll
                      allowCustom
                      allLabel="All Bangalore areas"
                      value={areaDraft}
                      onChange={setAreaDraft}
                      className="w-full"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="mobile-room-type">Room type</Label>
                    <Select
                      value={roomTypeDraft}
                      onValueChange={(v) =>
                        setRoomTypeDraft(v as RoomType | "ALL")
                      }
                    >
                      <SelectTrigger id="mobile-room-type" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Any room type</SelectItem>
                        <SelectItem value="PRIVATE">Private room</SelectItem>
                        <SelectItem value="SHARED">Shared room</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="mobile-gender">Gender preference</Label>
                    <Select
                      value={genderDraft}
                      onValueChange={(v) =>
                        setGenderDraft(v as GenderPreference | "ALL")
                      }
                    >
                      <SelectTrigger id="mobile-gender" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All preferences</SelectItem>
                        <SelectItem value="ANY">Any gender</SelectItem>
                        <SelectItem value="MALE">Male only</SelectItem>
                        <SelectItem value="FEMALE">Female only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <Label htmlFor="mobile-min-rent">Min rent (₹)</Label>
                      <Input
                        id="mobile-min-rent"
                        type="text"
                        inputMode="numeric"
                        placeholder="5000"
                        value={minRentDraft}
                        onChange={(e) =>
                          setMinRentDraft(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <Label htmlFor="mobile-max-rent">Max rent (₹)</Label>
                      <Input
                        id="mobile-max-rent"
                        type="text"
                        inputMode="numeric"
                        placeholder="30000"
                        value={maxRentDraft}
                        onChange={(e) =>
                          setMaxRentDraft(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="mobile-available-by">Move-in by</Label>
                    <Input
                      id="mobile-available-by"
                      type="date"
                      value={availableByDraft}
                      onChange={(e) => setAvailableByDraft(e.target.value)}
                      className="w-full min-w-0"
                    />
                  </div>

                  <SheetFooter className="px-0 pt-2">
                    <Button type="submit" className="w-full">
                      Apply filters
                    </Button>
                    {activeCount > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleResetAll}
                        className="w-full"
                      >
                        Clear all
                      </Button>
                    ) : null}
                  </SheetFooter>
                </form>
              </SheetContent>
            </Sheet>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search area or locality..."
                aria-label="Search listings by Bangalore area"
                className="pl-8"
              />
            </div>
            <Button
              type="submit"
              size="default"
              variant="secondary"
              className="shrink-0 text-[12.5px] sm:text-sm"
            >
              Search
            </Button>
          </form>
        </div>
      </div>

      <div className="hidden flex-wrap items-end gap-2.5 rounded-xl border bg-card/60 p-3 md:flex">
        <div className="flex flex-col gap-1">
          <Label htmlFor="desktop-room-type" className="text-xs text-muted-foreground">
            Room type
          </Label>
          <Select
            value={optimisticFilters.roomType}
            onValueChange={(value) =>
              navigateWith({ roomType: value as RoomType | "ALL" })
            }
          >
            <SelectTrigger id="desktop-room-type" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Any room</SelectItem>
              <SelectItem value="PRIVATE">Private</SelectItem>
              <SelectItem value="SHARED">Shared</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Label htmlFor="desktop-gender" className="text-xs text-muted-foreground">
            Gender
          </Label>
          <Select
            value={optimisticFilters.gender}
            onValueChange={(value) =>
              navigateWith({ gender: value as GenderPreference | "ALL" })
            }
          >
            <SelectTrigger id="desktop-gender" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="ANY">Any</SelectItem>
              <SelectItem value="MALE">Male only</SelectItem>
              <SelectItem value="FEMALE">Female only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <form
          onSubmit={handleApplyDesktopExtra}
          className="flex flex-1 flex-wrap items-end gap-2.5"
        >
          <div className="flex flex-col gap-1">
            <Label htmlFor="desktop-min-rent" className="text-xs text-muted-foreground">
              Min ₹
            </Label>
            <Input
              id="desktop-min-rent"
              type="text"
              inputMode="numeric"
              placeholder="Min"
              value={minRentDraft}
              onChange={(e) =>
                setMinRentDraft(e.target.value.replace(/\D/g, ""))
              }
              className="w-24"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="desktop-max-rent" className="text-xs text-muted-foreground">
              Max ₹
            </Label>
            <Input
              id="desktop-max-rent"
              type="text"
              inputMode="numeric"
              placeholder="Max"
              value={maxRentDraft}
              onChange={(e) =>
                setMaxRentDraft(e.target.value.replace(/\D/g, ""))
              }
              className="w-24"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="desktop-available-by" className="text-xs text-muted-foreground">
              Move-in by
            </Label>
            <Input
              id="desktop-available-by"
              type="date"
              value={availableByDraft}
              onChange={(e) => setAvailableByDraft(e.target.value)}
              className="w-38"
            />
          </div>

          <Button type="submit" size="default" variant="outline">
            Apply
          </Button>
          {activeCount > 0 ? (
            <Button
              type="button"
              size="default"
              variant="ghost"
              onClick={handleResetAll}
            >
              <X className="size-4" />
              <span>Clear</span>
            </Button>
          ) : null}
        </form>
      </div>

      {activeCount > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {optimisticFilters.q ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ q: "" })}
            >
              <span className="sr-only">Remove </span>Search: {optimisticFilters.q}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.area ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ area: "" })}
            >
              <span className="sr-only">Remove </span>Area: {optimisticFilters.area}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.type !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ type: "ALL" })}
            >
              <span className="sr-only">Remove </span>
              {optimisticFilters.type === "OFFERING" ? "Have room/flat" : "Need room"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.roomType !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ roomType: "ALL" })}
            >
              <span className="sr-only">Remove </span>
              {optimisticFilters.roomType === "PRIVATE" ? "Private room" : "Shared room"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.gender !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ gender: "ALL" })}
            >
              <span className="sr-only">Remove </span>Gender: {optimisticFilters.gender}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.minRent !== undefined || optimisticFilters.maxRent !== undefined ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() =>
                navigateWith({ minRent: undefined, maxRent: undefined })
              }
            >
              <span className="sr-only">Remove </span>Budget:{" "}
              {optimisticFilters.minRent !== undefined ? `₹${optimisticFilters.minRent}` : "₹0"} –{" "}
              {optimisticFilters.maxRent !== undefined ? `₹${optimisticFilters.maxRent}` : "Any"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {optimisticFilters.availableBy ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ availableBy: "" })}
            >
              <span className="sr-only">Remove </span>By {optimisticFilters.availableBy}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </search>
  );
}
