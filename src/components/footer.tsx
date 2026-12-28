import Link from "next/link";
import { Home } from "lucide-react";
import {
  APP_NAME,
  CREATOR_HANDLE,
  CREATOR_URL,
  LISTING_DISCLAIMER,
} from "@/lib/constants";
import { AsciiHeroBackground } from "@/components/ascii-hero-background";
import { BrowseFeedLink } from "@/components/browse-feed-link";

const EXPLORE_LINKS = [
  { label: "Browse Bangalore feed", href: "/#feed" },
  { label: "Have room/flat", href: "/?type=OFFERING#feed" },
  { label: "Need room/flatmate", href: "/?type=SEEKING#feed" },
  { label: "Post a listing", href: "/new" },
] as const;

const ACCOUNT_LINKS = [
  { label: "My listings", href: "/my-listings" },
  { label: "Sign in with Google", href: "/?login=1" },
] as const;

function XMarkIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-[#0000ff]/14 bg-background text-foreground">
      <AsciiHeroBackground variant="footer" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 42% in oklab, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.5) 62%, rgba(255, 255, 255, 0) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-10 sm:pt-14 sm:pb-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Home className="size-4" aria-hidden="true" />
              </span>
              <span className="text-2xl font-normal tracking-tight text-foreground">
                {APP_NAME}
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Free room and flatmate listings across Bangalore — built for
              techies and freshers moving without brokerage.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={CREATOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#0000ff]/18 bg-card/95 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XMarkIcon className="size-3.5 text-primary" />
                <span>Built by {CREATOR_HANDLE}</span>
              </a>
              <span className="text-xs tracking-[0.12em] text-primary/80 uppercase">
                BLR · 100% Free
              </span>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-8 md:col-span-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-[0.14em] text-primary uppercase">
                Explore
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    {link.href === "/#feed" ? (
                      <BrowseFeedLink className="inline-flex min-h-6 items-center transition-colors hover:text-primary">
                        {link.label}
                      </BrowseFeedLink>
                    ) : (
                      <Link
                        href={link.href}
                        className="inline-flex min-h-6 items-center transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium tracking-[0.14em] text-primary uppercase">
                Account &amp; X
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {ACCOUNT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-6 items-center transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href={CREATOR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-6 items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <XMarkIcon className="size-3.5 text-primary" />
                    <span>{CREATOR_HANDLE}</span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#0000ff]/14 pt-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>{LISTING_DISCLAIMER}</p>
          <a
            href={CREATOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            Built by {CREATOR_HANDLE}
          </a>
        </div>
      </div>
    </footer>
  );
}
