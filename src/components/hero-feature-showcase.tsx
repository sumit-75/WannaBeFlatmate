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
    description: `Listings go live immediately on submit, with up to ${MAX_ACTIVE_LISTINGS_PER_USER} active posts and ${MAX_PHOTOS_PER_LISTING} photos each.`,
  },
  {
    code: "03 · CONTACT GATE",
    icon: Lock,
    title: "Spam-protected handles",
    description:
      "Anyone can browse listings freely; WhatsApp and Telegram contacts reveal only after Google login.",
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
      className="mt-10 w-full max-w-5xl text-left sm:mt-12"
    >
      <h2 id="features-heading" className="sr-only">
        Core features of wannabeflatmate
      </h2>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_BLOCKS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.code}
              className="group flex flex-col gap-3 rounded-2xl border border-red-900/12 bg-card/90 p-5 shadow-[0_8px_28px_-14px_rgba(153,27,27,0.14)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_16px_36px_-14px_rgba(185,28,28,0.18)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary transition-colors group-hover:bg-primary/12">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium tracking-[0.12em] text-primary/85 uppercase">
                  {item.code}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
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
