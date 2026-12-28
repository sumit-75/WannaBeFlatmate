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
          "pointer-events-none absolute inset-0 transform-gpu bg-background/90 opacity-0 shadow-[0_6px_20px_-10px_rgba(0,0,255,0.14)] backdrop-blur-xs transition-opacity duration-200 ease-out",
          "data-[scrolled=true]:opacity-100"
        )}
      />
      <div className="relative z-10">{children}</div>
    </header>
  );
}
