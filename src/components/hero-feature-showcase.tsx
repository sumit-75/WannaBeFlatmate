import {
  Building2,
  Lock,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import {
  AUTO_HIDE_REPORT_THRESHOLD,
  MAX_ACTIVE_LISTINGS_PER_USER,
  MAX_PHOTOS_PER_LISTING,
} from "@/lib/constants";

const FEATURE_BLOCKS = [
  {
    code: "01 · TWO INTENTS",
    icon: Building2,
    title: "Offer a room or find one",
    description:
      "Post whether you have an open bedroom or need a flatmate across Bangalore — zero brokers.",
  },
  {
    code: "02 · INSTANT LIVE",
    icon: Zap,
    title: "No approval waiting room",
    description: `Up to ${MAX_ACTIVE_LISTINGS_PER_USER} active posts live instantly — upload up to ${MAX_PHOTOS_PER_LISTING} room photos when offering, or link socials when seeking.`,
  },
  {
    code: "03 · CONTACT GATE",
    icon: Lock,
    title: "Spam-protected handles",
    description:
      "Browse listings freely; WhatsApp, Telegram, and linked Instagram, LinkedIn, or X profiles reveal only after Google login.",
  },
  {
    code: "04 · BUILT TO SHARE",
    icon: Share2,
    title: "Auto X & WhatsApp previews",
    description:
      "Every post generates a 1200×630 Open Graph card and one-tap share links for X and group chats.",
  },
  {
    code: "05 · COMMUNITY KEPT",
    icon: ShieldCheck,
    title: "Report-based moderation",
    description: `Members can flag suspicious listings anytime — ${AUTO_HIDE_REPORT_THRESHOLD} unique reports automatically hide a post.`,
  },
  {
    code: "06 · ALL BANGALORE",
    icon: SlidersHorizontal,
    title: "Fast locality filtering",
    description:
      "Narrow down posts by area, monthly rent budget, room type, gender preference, and move-in date.",
  },
] as const;

export function HeroFeatureShowcase() {
  return (
    <section
      aria-labelledby="features-heading"
      className="mt-8 w-full max-w-5xl text-left sm:mt-12"
    >
      <h2 id="features-heading" className="sr-only">
        Core features of wannabeflatmate
      </h2>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-3">
        {FEATURE_BLOCKS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.code}
              className="group flex flex-col gap-3 rounded-2xl border border-[#0000ff]/14 bg-card p-4 shadow-xs contain-[layout_style_paint] transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-primary/45 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary transition-colors group-hover:bg-primary/12">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-right text-[9.5px] font-medium tracking-[0.12em] text-primary/85 uppercase sm:text-[11px]">
                  {item.code}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground sm:text-[15px]">
                  {item.title}
                </h3>
                <p className="text-[11.5px] leading-relaxed text-muted-foreground sm:text-[13px]">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
