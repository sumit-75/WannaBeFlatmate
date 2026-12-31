import Link from "next/link";
import {
  CREATOR_HANDLE,
  CREATOR_URL,
  LISTING_DISCLAIMER,
} from "@/lib/constants";
import { AsciiHeroBackground } from "@/components/ascii-hero-background";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-logo";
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
            "radial-gradient(ellipse 96% 84% at 50% 48% in oklab, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.8) 58%, rgba(255, 255, 255, 0.12) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          <div className="space-y-4 md:col-span-6">
            <Link
              href="/"
              className="inline-flex max-w-full items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-2.5"
            >
              <BrandLogoMark className="size-7 sm:size-8" />
              <BrandWordmark className="truncate text-[15px] sm:text-2xl" />
            </Link>

            <p className="max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Free room and flatmate listings across Bangalore — built for
              techies and freshers moving without brokerage.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={CREATOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#0000ff]/18 bg-card/95 px-3 py-1 text-[11.5px] font-medium text-foreground shadow-xs transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3.5 sm:py-1.5 sm:text-xs"
              >
                <XMarkIcon className="size-3 text-primary sm:size-3.5" />
                <span>Built by {CREATOR_HANDLE}</span>
              </a>
              <span className="text-[10.5px] tracking-[0.12em] text-primary/80 uppercase sm:text-xs">
                BLR · 100% Free
              </span>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-6 rounded-xl bg-background/60 p-3 -mx-3 sm:mx-0 sm:bg-transparent sm:p-0 md:col-span-6 md:gap-8"
          >
            <div className="space-y-2.5 sm:space-y-3">
              <p className="text-[10.5px] font-medium tracking-[0.14em] text-primary uppercase sm:text-xs">
                Explore
              </p>
              <ul className="space-y-1.5 text-[12.5px] text-muted-foreground sm:space-y-2 sm:text-sm">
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

            <div className="space-y-2.5 sm:space-y-3">
              <p className="text-[10.5px] font-medium tracking-[0.14em] text-primary uppercase sm:text-xs">
                Account &amp; X
              </p>
              <ul className="space-y-1.5 text-[12.5px] text-muted-foreground sm:space-y-2 sm:text-sm">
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

        <div className="-mx-3 mt-8 flex flex-col items-center justify-between gap-2 rounded-xl border-t border-[#0000ff]/14 bg-background/70 px-3 pt-4 pb-2 text-center text-[11px] text-muted-foreground sm:mx-0 sm:mt-10 sm:flex-row sm:rounded-none sm:bg-transparent sm:px-0 sm:pt-5 sm:pb-0 sm:text-left sm:text-xs">
          <p className="max-w-prose">{LISTING_DISCLAIMER}</p>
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
