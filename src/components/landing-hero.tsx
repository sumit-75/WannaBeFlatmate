import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, BedDouble, MapPin, PlusCircle } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import {
  formatInr,
  formatListingTypeShort,
  formatRoomTypeLabel,
} from "@/lib/format";
import { getHeroShowcaseSummary } from "@/lib/listings-queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const FEATURED_AREAS = [
  "Koramangala",
  "Indiranagar",
  "HSR Layout",
  "Whitefield",
  "BTM Layout",
  "Bellandur",
  "Sarjapur Road",
] as const;

function HeroPreviewFallback() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="ml-2 font-mono text-xs text-muted-foreground">
            {APP_NAME} · Bangalore feed
          </span>
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <Skeleton key={idx} className="h-32 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

async function HeroPreviewContent() {
  const { activeCount, previewListings } = await getHeroShowcaseSummary();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-rose-400/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-400/80" />
          </span>
          <span className="ml-1 truncate font-mono text-xs text-muted-foreground">
            {APP_NAME} · All of Bangalore
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs font-medium">
            {activeCount} active listing{activeCount === 1 ? "" : "s"}
          </Badge>
          <a
            href="#feed"
            className="hidden items-center gap-1 text-xs font-medium text-primary hover:underline sm:inline-flex"
          >
            <span>View feed</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {previewListings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Be the first to share a Bangalore room or flatmate search.
          </p>
          <Button asChild size="sm">
            <Link href="/new">Post a listing in 60s</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
          {previewListings.map((item) => (
            <Link
              key={item.id}
              href={`/listing/${item.id}`}
              className="group flex flex-col justify-between gap-2.5 rounded-xl border bg-background/85 p-3.5 text-left transition-colors hover:border-primary/45 hover:bg-background"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={item.type === "OFFERING" ? "default" : "secondary"}
                  className="text-[11px]"
                >
                  {formatListingTypeShort(item.type)}
                </Badge>
                <span className="text-sm font-bold tracking-tight text-foreground">
                  ₹{formatInr(item.rent)}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    /mo
                  </span>
                </span>
              </div>

              <p className="line-clamp-2 text-sm leading-snug font-semibold text-foreground group-hover:text-primary">
                {item.title}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <MapPin className="size-3 text-primary" aria-hidden="true" />
                  {item.area}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="size-3" aria-hidden="true" />
                  {formatRoomTypeLabel(item.roomType)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function LandingHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0c111d] text-white">
      <Image
        src="/images/bangalore-skyline-pixel.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-bottom opacity-95 select-none"
        aria-hidden="true"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(11,15,24,0.92) 0%, rgba(11,15,24,0.78) 36%, rgba(11,15,24,0.34) 64%, rgba(11,15,24,0.52) 84%, var(--background) 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-80"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 25%, rgba(11,15,24,0.85) 0%, rgba(11,15,24,0) 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-background to-transparent"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-12 pb-8 text-center sm:pt-14 sm:pb-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white/95 backdrop-blur-md">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          All of Bangalore · 100% Free · Zero Brokers
        </span>

        <h1
          className="mt-5 max-w-4xl font-display font-normal tracking-[-0.02em] text-balance text-white drop-shadow-sm"
          style={{
            fontSize: "clamp(2.35rem, 1.5rem + 3.5vw, 4.35rem)",
            lineHeight: 1.05,
          }}
        >
          Find your Bangalore flatmate,
          <br className="hidden sm:inline" /> without the broker tax
        </h1>

        <p className="mt-4 max-w-[54ch] text-pretty text-sm leading-relaxed text-white/85 sm:text-base">
          Post whether you have a room or need a flatmate. Browse live
          community listings across Bangalore and connect directly on WhatsApp or
          Telegram.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-10 rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 shadow-lg hover:bg-zinc-100"
          >
            <a href="#feed">
              <span>Explore Bangalore feed</span>
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-10 rounded-full border-white/30 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
          >
            <Link href="/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Post a listing free</span>
            </Link>
          </Button>
        </div>

        <div className="mt-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-card/95 text-card-foreground shadow-[0_28px_80px_-15px_rgba(0,0,0,0.7)] backdrop-blur-md sm:mt-12">
          <Suspense fallback={<HeroPreviewFallback />}>
            <HeroPreviewContent />
          </Suspense>
        </div>

        <div className="mt-6 flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-xs backdrop-blur-md">
          <span className="font-medium text-white/75">
            Popular across Bangalore
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {FEATURED_AREAS.map((area) => (
              <Link
                key={area}
                href={`/?area=${encodeURIComponent(area)}#feed`}
                className="font-medium text-white/90 transition-colors hover:text-primary hover:underline"
              >
                {area}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
