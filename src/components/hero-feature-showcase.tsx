"use client";

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Camera,
  Lock,
  MapPin,
  Share2,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import {
  APP_NAME,
  AUTO_HIDE_REPORT_THRESHOLD,
  MAX_PHOTOS_PER_LISTING,
} from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ExampleListing {
  id: "offering" | "seeking";
  tabLabel: string;
  typeLabel: string;
  badgeVariant: "default" | "secondary";
  rentLabel: string;
  rentNote: string;
  title: string;
  summary: string;
  area: string;
  roomType: string;
  genderPref: string;
  tags: readonly string[];
}

const EXAMPLE_LISTINGS: readonly ExampleListing[] = [
  {
    id: "offering",
    tabLabel: "Have room/flat",
    typeLabel: "Have room/flat",
    badgeVariant: "default",
    rentLabel: "₹22,000",
    rentNote: "Deposit ₹60k",
    title: "Sunny private room in 3BHK gated flat, 4th Block",
    summary:
      "Furnished setup with kitchen access, power backup, and walk to Sony Signal.",
    area: "Koramangala",
    roomType: "Private room",
    genderPref: "Any gender",
    tags: ["WFH", "non-smoker", "attached-bath"],
  },
  {
    id: "seeking",
    tabLabel: "Need room",
    typeLabel: "Need room/flatmate",
    badgeVariant: "secondary",
    rentLabel: "₹18,000",
    rentNote: "Monthly budget",
    title: "Software engineer moving to BLR looking for private room",
    summary:
      "Relocating next month for a hybrid role — clean, quiet flatmates near Sector 2.",
    area: "HSR Layout",
    roomType: "Private room",
    genderPref: "Male only",
    tags: ["WFH", "non-smoker", "techie"],
  },
] as const;

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Goes live in seconds",
    description: "Post a room or flatmate search with zero approval wait.",
  },
  {
    icon: Share2,
    title: "Built to share on X & WhatsApp",
    description: "Every post auto-generates a clean link preview card.",
  },
  {
    icon: Lock,
    title: "Protected contact details",
    description: "WhatsApp & Telegram handles stay hidden until Google login.",
  },
  {
    icon: ShieldCheck,
    title: "Community moderated",
    description: `${AUTO_HIDE_REPORT_THRESHOLD} unique user reports auto-hide suspicious listings.`,
  },
] as const;

export function HeroFeatureShowcase() {
  return (
    <div className="mt-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-red-500/25 bg-card/95 text-left text-card-foreground shadow-[0_28px_80px_-15px_rgba(0,0,0,0.82),0_0_48px_-18px_rgba(220,38,38,0.3)] backdrop-blur-md dark:border-red-500/20 dark:bg-card/95 sm:mt-12">
      <div className="grid divide-y divide-border/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-5 sm:p-7 lg:col-span-7">
          <Tabs defaultValue="offering" className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  Example listing
                </h2>
                <p className="text-xs text-muted-foreground">
                  Preview what gets published across Bangalore
                </p>
              </div>

              <TabsList aria-label="Example listing type" className="h-8">
                {EXAMPLE_LISTINGS.map((item) => (
                  <TabsTrigger
                    key={item.id}
                    value={item.id}
                    className="px-3 text-xs"
                  >
                    {item.tabLabel}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {EXAMPLE_LISTINGS.map((item) => (
              <TabsContent key={item.id} value={item.id}>
                <div className="flex flex-col gap-4 rounded-xl border border-border/80 bg-background/75 p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={item.badgeVariant}>{item.typeLabel}</Badge>
                    <p className="text-right text-base font-bold tracking-tight tabular-nums text-foreground sm:text-lg">
                      {item.rentLabel}
                      <span className="text-xs font-normal text-muted-foreground">
                        /mo · {item.rentNote}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-semibold leading-snug text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <MapPin
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      {item.area}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="size-3.5" aria-hidden="true" />
                      {item.roomType}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5" aria-hidden="true" />
                      {item.genderPref}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Camera className="size-3.5" aria-hidden="true" />
                      Up to {MAX_PHOTOS_PER_LISTING} photos
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="bg-muted/70 text-[11px] font-normal text-muted-foreground"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      <span>WhatsApp &amp; Telegram unlock on sign-in</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Share2
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      <span>Auto X &amp; WhatsApp card</span>
                    </span>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div className="flex flex-col justify-between gap-6 bg-muted/25 p-5 sm:p-7 lg:col-span-5">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                How {APP_NAME} works
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Direct flatmate discovery across Bangalore — zero brokers.
              </p>
            </div>

            <ul className="flex flex-col gap-4">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4 text-xs">
            <span className="text-muted-foreground">
              100% Free · Zero Brokers
            </span>
            <Link
              href="/new"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Post a listing</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
