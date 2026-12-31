import { Suspense } from "react";
import Link from "next/link";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-logo";
import { BrowseFeedLink } from "@/components/browse-feed-link";
import { NavbarAuth } from "@/components/navbar-auth";
import { NavbarShell } from "@/components/navbar-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function Navbar() {
  return (
    <NavbarShell>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1.5 px-2.5 sm:gap-4 sm:px-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-1.5 rounded-lg py-1 transition-opacity hover:opacity-90 sm:gap-2"
          >
            <BrandLogoMark className="size-7 transition-transform duration-200 group-hover:scale-105 sm:size-8" />
            <BrandWordmark className="truncate text-[11.5px] tracking-[0.02em] [text-shadow:0_1px_10px_rgba(255,255,255,0.9)] min-[360px]:text-[13.5px] min-[390px]:text-[15px] sm:text-[17px] sm:tracking-[0.04em]" />
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Bangalore
            </Badge>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 text-sm font-medium text-foreground/85 [text-shadow:0_1px_8px_rgba(255,255,255,0.85)] md:flex"
          >
            <BrowseFeedLink className="rounded-md px-2.5 py-1.5 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground">
              Browse
            </BrowseFeedLink>
            <Link
              href="/my-listings"
              className="rounded-md px-2.5 py-1.5 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground"
            >
              My Listings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Suspense
            fallback={
              <div className="flex items-center gap-2">
                <Skeleton className="hidden h-7 w-24 rounded-lg sm:block" />
                <Skeleton className="h-7 w-20 rounded-lg" />
              </div>
            }
          >
            <NavbarAuth />
          </Suspense>
        </div>
      </div>
    </NavbarShell>
  );
}
