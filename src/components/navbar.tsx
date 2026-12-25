import { Suspense } from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { NavbarAuth } from "@/components/navbar-auth";
import { NavbarShell } from "@/components/navbar-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function Navbar() {
  return (
    <NavbarShell>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2 rounded-lg py-1 transition-opacity hover:opacity-90"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-transform duration-200 group-hover:scale-105">
              <Home className="size-4" aria-hidden="true" />
            </span>
            <span className="hero-nav-text truncate font-display text-base font-normal tracking-normal text-foreground [text-shadow:0_1px_10px_rgba(255,255,255,0.65)] dark:[text-shadow:0_1px_10px_rgba(0,0,0,0.45)] sm:text-lg">
              {APP_NAME}
            </span>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Bangalore
            </Badge>
          </Link>

          <nav
            aria-label="Primary"
            className="hero-nav-text hidden items-center gap-1 text-sm font-medium text-foreground/90 [text-shadow:0_1px_8px_rgba(255,255,255,0.6)] dark:[text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:flex"
          >
            <Link
              href="/"
              className="rounded-md px-2.5 py-1.5 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground"
            >
              Browse
            </Link>
            <Link
              href="/my-listings"
              className="rounded-md px-2.5 py-1.5 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground"
            >
              My Listings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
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
