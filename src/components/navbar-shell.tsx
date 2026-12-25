"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function NavbarShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [pastDarkHero, setPastDarkHero] = React.useState(false);

  React.useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports(
        "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
      );

    const checkState = () => {
      if (!supportsScrollTimeline) {
        setScrolled(window.scrollY > 16);
      }

      const heroSurface =
        document.querySelector<HTMLElement>("[data-hero-surface]");
      setPastDarkHero(
        heroSurface !== null && heroSurface.getBoundingClientRect().bottom <= 56
      );
    };

    checkState();

    const mainEl = document.getElementById("main-content");
    const observer = mainEl ? new MutationObserver(checkState) : null;
    if (mainEl && observer) {
      observer.observe(mainEl, { childList: true, subtree: true });
    }

    window.addEventListener("scroll", checkState, { passive: true });
    window.addEventListener("resize", checkState, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkState);
      window.removeEventListener("resize", checkState);
    };
  }, []);

  return (
    <header
      data-past-hero={pastDarkHero ? "true" : "false"}
      className="sticky top-0 z-40"
    >
      <div
        aria-hidden="true"
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "navbar-glass-scroll pointer-events-none absolute inset-x-0 top-0 -bottom-4 bg-transparent backdrop-blur-xs transition-[backdrop-filter] duration-300 ease-out [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)]",
          "data-[scrolled=true]:backdrop-blur-2xl data-[scrolled=true]:backdrop-saturate-150"
        )}
      />
      <div className="relative z-10">{children}</div>
    </header>
  );
}
