"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function NavbarShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("(animation-timeline: scroll()) and (animation-range: 0% 100%)");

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
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={cn(
        "navbar-glass-scroll sticky top-0 z-40 border-b border-border/40 bg-background/65 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out",
        "data-[scrolled=true]:border-border/80 data-[scrolled=true]:bg-background/78 data-[scrolled=true]:shadow-lg data-[scrolled=true]:backdrop-blur-2xl"
      )}
    >
      {children}
    </header>
  );
}
