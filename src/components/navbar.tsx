import { Suspense } from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { NavbarAuth } from "@/components/navbar-auth";
import { NavbarShell } from "@/components/navbar-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";

export function Navbar() {
  return (
    <NavbarShell>
      <div className="flex h-12 items-center justify-between gap-2 px-2.5 sm:h-13 sm:gap-4 sm:px-3.5">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 rounded-full pl-1 pr-2 py-1 transition-opacity hover:opacity-90"
        >
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 shadow-xs transition-transform duration-200 group-hover:scale-105">
            <Home className="size-3.5" aria-hidden="true" />
          </span>
          <span className="truncate font-display text-base font-normal tracking-normal text-white sm:text-lg">
            {APP_NAME}
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 text-xs font-medium text-zinc-300 md:flex"
        >
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-white/10 hover:text-white"
          >
            Browse
          </Link>
          <Link
            href="/my-listings"
            className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-white/10 hover:text-white"
          >
            My Listings
          </Link>
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Suspense
            fallback={
              <div className="flex items-center gap-1.5">
                <Skeleton className="hidden h-7 w-20 rounded-full bg-white/15 sm:block" />
                <Skeleton className="h-7 w-20 rounded-full bg-white/20" />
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
