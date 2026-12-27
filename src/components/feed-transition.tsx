"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FEED_NAVIGATE_EVENT,
} from "@/components/browse-feed-link";
import { FeedGridSkeleton } from "@/components/feed-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

interface FeedTransitionContextValue {
  isPending: boolean;
  navigateFeed: (href: string) => void;
}

const FeedTransitionContext =
  React.createContext<FeedTransitionContextValue | null>(null);

export function FeedTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const navigateFeed = React.useCallback(
    (href: string) => {
      startTransition(() => {
        router.push(href, { scroll: false });
      });
    },
    [router]
  );

  React.useEffect(() => {
    const onFeedNavigate = (event: Event) => {
      if (!(event instanceof CustomEvent) || typeof event.detail !== "string") {
        return;
      }
      event.preventDefault();
      navigateFeed(event.detail);
    };

    window.addEventListener(FEED_NAVIGATE_EVENT, onFeedNavigate);
    return () => {
      window.removeEventListener(FEED_NAVIGATE_EVENT, onFeedNavigate);
    };
  }, [navigateFeed]);

  const value = React.useMemo(
    () => ({ isPending, navigateFeed }),
    [isPending, navigateFeed]
  );

  return (
    <FeedTransitionContext.Provider value={value}>
      {children}
    </FeedTransitionContext.Provider>
  );
}

export function useFeedTransition() {
  return React.useContext(FeedTransitionContext);
}

export function FeedResultsContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = useFeedTransition();

  if (ctx?.isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Updating Bangalore listings"
        className="flex flex-col gap-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </div>
        <FeedGridSkeleton count={6} />
      </div>
    );
  }

  return <>{children}</>;
}

export function FeedTransitionLink({
  href,
  onClick,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href"> & { href: string }) {
  const ctx = useFeedTransition();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      !ctx ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    ctx.navigateFeed(href);
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
