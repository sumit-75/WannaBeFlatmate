import Link from "next/link";
import {
  ArrowRight,
  Lock,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { APP_NAME, CREATOR_HANDLE, LISTING_DISCLAIMER } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function LandingShowcase() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="outline" className="gap-1.5 px-3 py-1">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          <span>Why {APP_NAME}</span>
        </Badge>
        <h2
          className="max-w-2xl font-display font-medium tracking-[-0.02em] text-balance text-foreground"
          style={{
            fontSize: "clamp(1.85rem, 1.35rem + 2vw, 2.9rem)",
            lineHeight: 1.08,
          }}
        >
          Built for direct flatmate hunts,
          <br className="hidden sm:inline" /> zero brokerage noise
        </h2>
      </div>

      <div className="grid gap-8 rounded-2xl border bg-card p-6 shadow-xs sm:p-8 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <Badge>Koramangala · Private room</Badge>
            <span className="font-mono text-xs text-muted-foreground">
              Live instantly
            </span>
          </div>

          <div className="rounded-xl border bg-background p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-primary">
                Auto OG Card on X &amp; WhatsApp
              </span>
              <Share2 className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <p className="mt-1.5 text-base font-semibold">
              Sunny private room in 3BHK gated flat
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              ₹22,000/mo · Direct WhatsApp &amp; Telegram unlocked after Google
              sign-in
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-lg border bg-background/80 p-3 text-xs">
              <Lock className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-muted-foreground">
                Contacts gated behind Google OAuth
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border bg-background/80 p-3 text-xs">
              <ShieldCheck
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="text-muted-foreground">
                Auto-hidden after 3 unique reports
              </span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">{LISTING_DISCLAIMER}</p>
        </div>

        <div className="flex flex-col items-start gap-4">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageCircle className="size-5" aria-hidden="true" />
          </span>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Why {APP_NAME} skips gatekeepers
          </h3>
          <p className="max-w-[54ch] text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            Posting goes live immediately with zero approval queue, generous
            anti-spam quotas (up to 3 active posts), and shareable link previews
            tailored for X ({CREATOR_HANDLE}) and Bangalore WhatsApp groups.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="sm">
              <Link href="/new">
                <span>Post a listing</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="#feed">Browse active rooms</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
