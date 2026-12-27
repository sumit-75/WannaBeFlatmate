"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const HEADER_OFFSET_PX = 68;
export const FEED_NAVIGATE_EVENT = "wannabeflatmate:feed-navigate";

let pendingScrollToFeed = false;

export function markPendingFeedScroll() {
  pendingScrollToFeed = true;
}

function getVisibleFeedElement(): HTMLElement | null {
  if (typeof window === "undefined") {
    return null;
  }
  const target = document.getElementById("feed");
  if (!target || target.getClientRects().length === 0) {
    return null;
  }
  return target;
}

export function scrollToFeed() {
  const target = getVisibleFeedElement();
  if (!target) {
    return;
  }

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const top = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX
  );

  window.scrollTo({
    top,
    behavior: prefersReduced ? "auto" : "smooth",
  });
}

interface BrowseFeedLinkProps
  extends Omit<React.ComponentProps<typeof Link>, "href"> {
  onBeforeScroll?: () => void;
  delayBeforeScrollMs?: number;
}

export function BrowseFeedLink({
  onBeforeScroll,
  delayBeforeScrollMs = 0,
  onClick,
  children,
  ...props
}: BrowseFeedLinkProps) {
  const router = useRouter();
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    // Check pathname + layout visibility because Next.js <Activity> keeps `/` mounted while hidden
    const isHomePath = window.location.pathname === "/";
    const feedElement = isHomePath ? getVisibleFeedElement() : null;
    if (!feedElement) {
      markPendingFeedScroll();
      onBeforeScroll?.();
      return;
    }

    event.preventDefault();
    onBeforeScroll?.();

    const runScroll = () => {
      if (window.location.search.length > 0) {
        const eventDispatched = window.dispatchEvent(
          new CustomEvent<string>(FEED_NAVIGATE_EVENT, {
            detail: "/#feed",
            cancelable: true,
          })
        );
        // Fallback if no FeedTransitionProvider listener handled the event
        if (eventDispatched) {
          router.push("/#feed", { scroll: false });
        }
      } else {
        window.history.replaceState(window.history.state, "", "/#feed");
      }

      scrollToFeed();
    };

    if (delayBeforeScrollMs > 0) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(runScroll, delayBeforeScrollMs);
      return;
    }

    runScroll();
  };

  return (
    <Link href="/#feed" onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}

export function FeedHashScroller() {
  React.useEffect(() => {
    if (window.location.pathname !== "/" || !pendingScrollToFeed) {
      return;
    }

    let rafTwo = 0;
    const rafOne = window.requestAnimationFrame(() => {
      rafTwo = window.requestAnimationFrame(() => {
        if (
          window.location.pathname === "/" &&
          pendingScrollToFeed &&
          getVisibleFeedElement()
        ) {
          pendingScrollToFeed = false;
          scrollToFeed();
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(rafOne);
      if (rafTwo) {
        window.cancelAnimationFrame(rafTwo);
      }
    };
  }, []);

  return null;
}
