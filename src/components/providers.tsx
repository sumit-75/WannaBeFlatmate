"use client";

import * as React from "react";
import { NavigationSkeletonOverlay } from "@/components/navigation-skeleton-overlay";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <React.Suspense fallback={null}>
        <NavigationSkeletonOverlay />
      </React.Suspense>
      <Toaster richColors position="top-center" />
    </>
  );
}
