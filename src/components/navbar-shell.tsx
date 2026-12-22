"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function NavbarShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports(
        "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
      );

    if (supportsScrollTimeline) {
      return;
    }

    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-4xl px-3 sm:px-4">
      <div
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "navbar-glass-scroll rounded-full border border-white/15 bg-zinc-950/80 text-white shadow-[0_12px_36px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-out",
          "data-[scrolled=true]:bg-zinc-950/90 data-[scrolled=true]:shadow-[0_18px_44px_-14px_rgba(0,0,0,0.62)] data-[scrolled=true]:backdrop-blur-2xl"
        )}
      >
        {children}
      </div>
    </header>
  );
}
