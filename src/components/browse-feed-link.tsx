"use client";

import * as React from "react";
import Link from "next/link";

const HEADER_OFFSET_PX = 68;

function scrollToFeed() {
  if (typeof window === "undefined") {
    return;
  }

  const target = document.getElementById("feed");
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

    const feedElement = document.getElementById("feed");
    if (!feedElement) {
      onBeforeScroll?.();
      return;
    }

    event.preventDefault();
    onBeforeScroll?.();
    window.history.replaceState(null, "", "#feed");

    if (delayBeforeScrollMs > 0) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(scrollToFeed, delayBeforeScrollMs);
      return;
    }

    scrollToFeed();
  };

  return (
    <Link href="/#feed" onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
