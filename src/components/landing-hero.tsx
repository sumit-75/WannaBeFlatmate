import Link from "next/link";
import { ArrowDown, PlusCircle } from "lucide-react";
import { AsciiHeroBackground } from "@/components/ascii-hero-background";
import { HeroFeatureShowcase } from "@/components/hero-feature-showcase";
import { Button } from "@/components/ui/button";

export function LandingHero() {
  return (
    <section
      data-hero-surface=""
      className="relative isolate -mt-14 overflow-hidden border-b border-red-950/70 bg-[#060203] pt-14 text-zinc-50 dark:border-red-900/35"
    >
      <AsciiHeroBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 h-80"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 42% in oklab, rgba(6, 2, 3, 0.84) 0%, rgba(12, 3, 5, 0.52) 55%, rgba(6, 2, 3, 0) 85%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-12 pb-10 text-center sm:pt-16 sm:pb-14">
        <h1
          className="max-w-4xl font-display font-normal tracking-[-0.02em] text-balance text-zinc-50 drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]"
          style={{
            fontSize: "clamp(2.35rem, 1.5rem + 3.5vw, 4.35rem)",
            lineHeight: 1.05,
          }}
        >
          Find your Bangalore flatmate,
          <br className="hidden sm:inline" /> without the broker tax
        </h1>

        <p className="mt-4 max-w-[54ch] text-pretty text-sm font-medium leading-relaxed text-zinc-300 drop-shadow-[0_1px_12px_rgba(0,0,0,0.85)] sm:text-base">
          Post whether you have a room or need a flatmate. Browse live
          community listings across Bangalore and connect directly on WhatsApp or
          Telegram.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-10 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-[0_0_28px_-4px_rgba(220,38,38,0.6)] hover:bg-red-500"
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
            className="h-10 rounded-full border-red-500/35 bg-black/55 px-6 text-sm font-semibold text-zinc-100 backdrop-blur-md hover:border-red-400/60 hover:bg-red-950/55 hover:text-white"
          >
            <Link href="/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Post a listing free</span>
            </Link>
          </Button>
        </div>

        <HeroFeatureShowcase />
      </div>
    </section>
  );
}
