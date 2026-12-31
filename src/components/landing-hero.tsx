import Link from "next/link";
import { ArrowDown, PlusCircle } from "lucide-react";
import { AsciiHeroBackground } from "@/components/ascii-hero-background";
import { BrowseFeedLink } from "@/components/browse-feed-link";
import { HeroFeatureShowcase } from "@/components/hero-feature-showcase";
import { Button } from "@/components/ui/button";

export function LandingHero() {
  return (
    <section className="relative isolate -mt-14 overflow-hidden border-b border-[#0000ff]/12 bg-background pt-14 text-foreground">
      <AsciiHeroBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 h-96 sm:h-80"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 42% in oklab, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.72) 55%, rgba(255, 255, 255, 0) 88%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-10 pb-10 text-center sm:pt-16 sm:pb-16">
        <h1 className="max-w-4xl font-display text-[clamp(1.65rem,1.1rem+2.8vw,2.35rem)] leading-[1.08] font-normal tracking-[-0.02em] text-balance text-foreground sm:text-[clamp(2.35rem,1.5rem+3.5vw,4.35rem)] sm:leading-[1.05]">
          Find your Bangalore flatmate,
          <br className="hidden sm:inline" /> without the broker tax
        </h1>

        <p className="mt-3 max-w-[54ch] text-pretty text-[12.5px] font-medium leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
          Post whether you have a room or need a flatmate. Browse live
          community listings across Bangalore and connect directly on WhatsApp or
          Telegram.
        </p>

        <div className="mt-5 flex w-full max-w-xs flex-col items-stretch justify-center gap-2 sm:mt-6 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <Button
            asChild
            size="lg"
            className="h-9 w-full rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground shadow-[0_12px_28px_-6px_rgba(0,0,255,0.4)] hover:bg-primary/90 sm:h-10 sm:w-auto sm:px-6 sm:text-sm"
          >
            <BrowseFeedLink>
              <span>Explore Bangalore feed</span>
              <ArrowDown className="size-3.5 sm:size-4" aria-hidden="true" />
            </BrowseFeedLink>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-9 w-full rounded-full border-[#0000ff]/22 bg-card/95 px-5 text-[13px] font-semibold text-foreground shadow-xs hover:border-primary/50 hover:bg-card sm:h-10 sm:w-auto sm:px-6 sm:text-sm"
          >
            <Link href="/new">
              <PlusCircle className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              <span>Post a listing free</span>
            </Link>
          </Button>
        </div>

        <HeroFeatureShowcase />
      </div>
    </section>
  );
}
