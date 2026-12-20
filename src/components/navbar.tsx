import { Suspense } from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { NavbarAuth } from "@/components/navbar-auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Home className="size-4" aria-hidden="true" />
            </span>
            <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
              {APP_NAME}
            </span>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Bangalore
            </Badge>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 text-sm font-medium text-muted-foreground md:flex"
          >
            <Link
              href="/"
              className="transition-colors hover:text-foreground"
            >
              Browse
            </Link>
            <Link
              href="/my-listings"
              className="transition-colors hover:text-foreground"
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
    </header>
  );
}
