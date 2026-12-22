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
    <header className="sticky top-0 z-40">
      <div
        aria-hidden="true"
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "navbar-glass-scroll pointer-events-none absolute inset-x-0 top-0 -bottom-4 bg-background/45 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,backdrop-filter] duration-300 ease-out [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)]",
          "data-[scrolled=true]:bg-background/74 data-[scrolled=true]:backdrop-blur-2xl"
        )}
      />
      <div className="relative z-10">{children}</div>
    </header>
  );
}
