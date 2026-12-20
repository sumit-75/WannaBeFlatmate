"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { BANGALORE_AREAS } from "@/lib/constants";
import {
  buildFeedUrl,
  countActiveFilters,
  DEFAULT_FEED_FILTERS,
  type FeedFilters,
} from "@/lib/validations/feed";
import type { GenderPreference, ListingType, RoomType } from "@/types";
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
  const areaDatalistId = React.useId();
  const [sheetOpen, setSheetOpen] = React.useState(false);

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

  const activeCount = countActiveFilters(filters);

  const navigateWith = (overrides: Partial<FeedFilters>) => {
    router.push(buildFeedUrl(filters, { ...overrides, page: 1 }), {
      scroll: false,
    });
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
    router.push(buildFeedUrl(DEFAULT_FEED_FILTERS), { scroll: false });
  };

  return (
    <search aria-label="Filter Bangalore flatmate listings" className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={filters.type}
          onValueChange={(value) =>
            navigateWith({ type: value as ListingType | "ALL" })
          }
          className="w-full md:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3 md:inline-flex md:w-auto">
            <TabsTrigger value="ALL" className="whitespace-nowrap">
              All
            </TabsTrigger>
            <TabsTrigger value="OFFERING" className="whitespace-nowrap">
              Have room
            </TabsTrigger>
            <TabsTrigger value="SEEKING" className="whitespace-nowrap">
              Need room
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 md:flex-1 md:max-w-md">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                list={areaDatalistId}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by Bangalore area (e.g. Indiranagar)"
                aria-label="Search listings by Bangalore area"
                className="pl-8"
              />
            </div>
            <Button type="submit" size="default" variant="secondary">
              Search
            </Button>
          </form>

          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="default"
                className="shrink-0 gap-1.5 md:hidden"
                aria-label="Open filters"
              >
                <SlidersHorizontal className="size-4" />
                <span>Filters</span>
                {activeCount > 0 ? (
                  <Badge className="h-4 min-w-4 px-1 text-[10px]">
                    {activeCount}
                  </Badge>
                ) : null}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetHeader>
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
                  <Input
                    id="mobile-area"
                    list={areaDatalistId}
                    placeholder="e.g. Koramangala"
                    value={areaDraft}
                    onChange={(e) => setAreaDraft(e.target.value)}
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
                  <div className="flex flex-col gap-1.5">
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
                  <div className="flex flex-col gap-1.5">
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
      </div>

      <datalist id={areaDatalistId}>
        {BANGALORE_AREAS.map((area) => (
          <option key={area} value={area} />
        ))}
      </datalist>

      <div className="hidden flex-wrap items-end gap-2.5 rounded-xl border bg-card/60 p-3 md:flex">
        <div className="flex flex-col gap-1">
          <Label htmlFor="desktop-room-type" className="text-xs text-muted-foreground">
            Room type
          </Label>
          <Select
            value={filters.roomType}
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
            value={filters.gender}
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
            <Label htmlFor="desktop-area" className="text-xs text-muted-foreground">
              Area filter
            </Label>
            <Select
              value={filters.area || "__ALL__"}
              onValueChange={(val) => {
                const nextArea = val === "__ALL__" ? "" : val;
                setAreaDraft(nextArea);
                navigateWith({ area: nextArea });
              }}
            >
              <SelectTrigger id="desktop-area" className="w-44">
                <SelectValue placeholder="All Bangalore" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__ALL__">All Bangalore</SelectItem>
                {BANGALORE_AREAS.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
          {filters.q ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ q: "" })}
            >
              <span className="sr-only">Remove </span>Search: {filters.q}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.area ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ area: "" })}
            >
              <span className="sr-only">Remove </span>Area: {filters.area}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.type !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ type: "ALL" })}
            >
              <span className="sr-only">Remove </span>
              {filters.type === "OFFERING" ? "Have room/flat" : "Need room"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.roomType !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ roomType: "ALL" })}
            >
              <span className="sr-only">Remove </span>
              {filters.roomType === "PRIVATE" ? "Private room" : "Shared room"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.gender !== "ALL" ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ gender: "ALL" })}
            >
              <span className="sr-only">Remove </span>Gender: {filters.gender}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.minRent !== undefined || filters.maxRent !== undefined ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() =>
                navigateWith({ minRent: undefined, maxRent: undefined })
              }
            >
              <span className="sr-only">Remove </span>Budget:{" "}
              {filters.minRent !== undefined ? `₹${filters.minRent}` : "₹0"} –{" "}
              {filters.maxRent !== undefined ? `₹${filters.maxRent}` : "Any"}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
          {filters.availableBy ? (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => navigateWith({ availableBy: "" })}
            >
              <span className="sr-only">Remove </span>By {filters.availableBy}
              <X className="size-3" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </search>
  );
}
