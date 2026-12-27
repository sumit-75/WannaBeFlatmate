import Link from "next/link";
import { ArrowDown, PlusCircle } from "lucide-react";
import { AsciiHeroBackground } from "@/components/ascii-hero-background";
import { BrowseFeedLink } from "@/components/browse-feed-link";
import { HeroFeatureShowcase } from "@/components/hero-feature-showcase";
import { Button } from "@/components/ui/button";

export function LandingHero() {
  return (
    <section className="relative isolate -mt-14 overflow-hidden border-b border-red-900/10 bg-background pt-14 text-foreground">
      <AsciiHeroBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 h-80"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 42% in oklab, rgba(250, 246, 240, 0.92) 0%, rgba(250, 246, 240, 0.65) 55%, rgba(250, 246, 240, 0) 88%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-12 pb-12 text-center sm:pt-16 sm:pb-16">
        <h1
          className="max-w-4xl font-display font-normal tracking-[-0.02em] text-balance text-foreground"
          style={{
            fontSize: "clamp(2.35rem, 1.5rem + 3.5vw, 4.35rem)",
            lineHeight: 1.05,
          }}
        >
          Find your Bangalore flatmate,
          <br className="hidden sm:inline" /> without the broker tax
        </h1>

        <p className="mt-4 max-w-[54ch] text-pretty text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          Post whether you have a room or need a flatmate. Browse live
          community listings across Bangalore and connect directly on WhatsApp or
          Telegram.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-6px_rgba(185,28,28,0.45)] hover:bg-primary/90"
          >
            <BrowseFeedLink>
              <span>Explore Bangalore feed</span>
              <ArrowDown className="size-4" aria-hidden="true" />
            </BrowseFeedLink>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-10 rounded-full border-red-900/20 bg-card/95 px-6 text-sm font-semibold text-foreground shadow-xs hover:border-primary/45 hover:bg-card"
          >
            <Link href="/new">
              <PlusCircle className="size-4 text-primary" aria-hidden="true" />
              <span>Post a listing free</span>
            </Link>
          </Button>
        </div>

        <HeroFeatureShowcase />
      </div>
    </section>
  );
}
