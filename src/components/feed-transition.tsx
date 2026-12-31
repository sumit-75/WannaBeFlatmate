"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FEED_NAVIGATE_EVENT } from "@/components/browse-feed-link";
import { cn } from "@/lib/utils";

interface FeedTransitionContextValue {
  isPending: boolean;
  navigateFeed: (href: string, onStart?: () => void) => void;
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
    (href: string, onStart?: () => void) => {
      startTransition(() => {
        onStart?.();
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
  const isPending = Boolean(ctx?.isPending);

  return (
    <div
      aria-busy={isPending || undefined}
      className="relative flex flex-col gap-6"
    >
      {isPending ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Updating Bangalore listings"
          className="pointer-events-none sticky top-14 z-10 h-0.5 w-full overflow-hidden rounded-full bg-primary/15"
        >
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      ) : null}
      <div
        className={cn(
          "flex flex-col gap-6 transition-opacity duration-150",
          isPending && "pointer-events-none opacity-60"
        )}
      >
        {children}
      </div>
    </div>
  );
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
