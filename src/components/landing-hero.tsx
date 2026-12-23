import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getHeroShowcaseSummary } from "@/lib/listings-queries";
import { HeroAreaBar } from "@/components/hero-area-bar";
import { Skeleton } from "@/components/ui/skeleton";

const FEATURED_LOCALITIES = [
  "Koramangala",
  "Indiranagar",
  "HSR Layout",
  "Whitefield",
  "BTM Layout",
  "Bellandur",
] as const;

async function ActiveListingCountLabel() {
  const { activeCount } = await getHeroShowcaseSummary();
  return (
    <span>
      {activeCount > 0
        ? `${activeCount} live rooms & flatmate posts across Bangalore`
        : "Browse neighborhoods across Bangalore"}
    </span>
  );
}

export function LandingHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-64 opacity-45 blur-3xl dark:opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 40% 60% at 15% 100%, rgba(251, 146, 60, 0.25), transparent), radial-gradient(ellipse 42% 60% at 50% 100%, rgba(250, 204, 21, 0.22), transparent), radial-gradient(ellipse 40% 60% at 85% 100%, rgba(244, 114, 182, 0.22), transparent)",
        }}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col px-3 pt-4 pb-10 sm:px-4 sm:pt-6 sm:pb-14">
        <div className="relative aspect-[1536/779] w-full overflow-hidden rounded-2xl border border-border/60 bg-sky-100 shadow-sm dark:bg-zinc-900">
          <Image
            src="/images/bangalore-skyline-pixel.jpg"
            alt="Pixel art illustration of the Bangalore skyline and green tree canopy under blue skies"
            width={1536}
            height={779}
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="block size-full object-cover"
          />
        </div>

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[1.2fr_0.9fr] lg:items-end">
          <div className="flex flex-col gap-6">
            <h1
              className="max-w-2xl font-sans font-semibold tracking-[-0.03em] text-balance text-foreground"
              style={{
                fontSize: "clamp(2.1rem, 1.45rem + 2.6vw, 3.45rem)",
                lineHeight: 1.06,
              }}
            >
              Find a room or flatmate in Bangalore,{" "}
              <span className="font-display font-normal tracking-[-0.015em] text-[1.08em]">
                directly
              </span>
            </h1>

            <div className="flex flex-col gap-2.5">
              <p className="text-xs text-muted-foreground">
                <Suspense fallback={<Skeleton className="inline-block h-3.5 w-52 align-middle" />}>
                  <ActiveListingCountLabel />
                </Suspense>
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {FEATURED_LOCALITIES.map((area) => (
                  <Link
                    key={area}
                    href={`/?area=${encodeURIComponent(area)}#feed`}
                    className="text-sm font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-primary hover:underline"
                  >
                    {area}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:items-start lg:justify-self-end lg:pb-0.5">
            <p className="max-w-[42ch] text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              Post your room or search in 60 seconds — free forever, zero
              broker fees, and instant X &amp; WhatsApp sharing.
            </p>
            <HeroAreaBar />
          </div>
        </div>
      </div>
    </section>
  );
}
