"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function NavbarShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 16;
      setScrolled((prev) => (prev === next ? prev : next));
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
          "pointer-events-none absolute inset-0 transform-gpu bg-background/95 opacity-0 shadow-[0_6px_20px_-10px_rgba(0,0,255,0.14)] transition-opacity duration-150 ease-out sm:bg-background/90 sm:backdrop-blur-xs",
          "data-[scrolled=true]:opacity-100"
        )}
      />
      <div className="relative z-10">{children}</div>
    </header>
  );
}
