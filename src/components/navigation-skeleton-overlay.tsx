"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  AdminQueueSkeleton,
  AuthErrorSkeleton,
  EditListingSkeleton,
  HomePageSkeleton,
  ListingDetailSkeleton,
  MyListingsSkeleton,
  NewListingSkeleton,
} from "@/components/feed-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

function RouteSkeletonContent({ targetPath }: { targetPath: string }) {
  if (targetPath === "/") {
    return <HomePageSkeleton />;
  }

  if (targetPath === "/new") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <NewListingSkeleton />
      </div>
    );
  }

  if (targetPath === "/my-listings") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <MyListingsSkeleton />
      </div>
    );
  }

  if (
    targetPath.startsWith("/my-listings/") &&
    targetPath.endsWith("/edit")
  ) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <EditListingSkeleton />
      </div>
    );
  }

  if (targetPath.startsWith("/listing/")) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
        <Skeleton className="h-5 w-44" />
        <ListingDetailSkeleton />
      </div>
    );
  }

  if (targetPath === "/admin") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <AdminQueueSkeleton />
      </div>
    );
  }

  if (targetPath === "/auth/error") {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-12">
        <AuthErrorSkeleton />
      </div>
    );
  }

  return <HomePageSkeleton />;
}

interface PendingNavigation {
  targetPath: string;
  fromUrl: string;
  force?: boolean;
}

let pendingNavState: PendingNavigation | null = null;
let pendingTimeoutId: ReturnType<typeof setTimeout> | null = null;
const navListeners = new Set<() => void>();

function emitNavChange() {
  for (const listener of navListeners) {
    listener();
  }
}

export function clearPendingNavigation() {
  if (pendingTimeoutId) {
    clearTimeout(pendingTimeoutId);
    pendingTimeoutId = null;
  }
  if (pendingNavState === null) {
    return;
  }
  pendingNavState = null;
  emitNavChange();
}

export function startSigningOutSkeleton() {
  if (typeof window === "undefined") {
    return;
  }
  const fromUrl = `${window.location.pathname}${window.location.search}`;
  setPendingNavigation({
    targetPath: "/",
    fromUrl,
    force: true,
  });
}

function setPendingNavigation(next: PendingNavigation) {
  if (pendingTimeoutId) {
    clearTimeout(pendingTimeoutId);
  }
  pendingNavState = next;
  pendingTimeoutId = setTimeout(clearPendingNavigation, 12000);
  emitNavChange();
}

function subscribeNav(listener: () => void) {
  navListeners.add(listener);
  return () => {
    navListeners.delete(listener);
  };
}

function getNavSnapshot() {
  return pendingNavState;
}

function getNavServerSnapshot() {
  return null;
}

export function NavigationSkeletonOverlay() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const currentUrl = searchKey ? `${pathname}?${searchKey}` : pathname;

  const pendingNav = React.useSyncExternalStore(
    subscribeNav,
    getNavSnapshot,
    getNavServerSnapshot
  );
  const currentUrlRef = React.useRef(currentUrl);

  React.useEffect(() => {
    currentUrlRef.current = currentUrl;
    return () => {
      clearPendingNavigation();
    };
  }, [currentUrl]);

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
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

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.dataset.noRouteSkeleton === "true" ||
        anchor.getAttribute("aria-disabled") === "true" ||
        Boolean(anchor.closest("[aria-disabled='true'], [disabled]"))
      ) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) {
        return;
      }

      if (dest.pathname === window.location.pathname) {
        clearPendingNavigation();
        return;
      }

      setPendingNavigation({
        targetPath: dest.pathname,
        fromUrl: currentUrlRef.current,
      });
    };

    // Listen in capture phase so next/link's own e.preventDefault() does not suppress the overlay
    document.addEventListener("click", handleClick, { capture: true });
    window.addEventListener("popstate", clearPendingNavigation);

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      window.removeEventListener("popstate", clearPendingNavigation);
      clearPendingNavigation();
    };
  }, []);

  if (
    !pendingNav ||
    (!pendingNav.force &&
      (pendingNav.fromUrl !== currentUrl || pendingNav.targetPath === pathname))
  ) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={pendingNav.force ? "Signing out" : "Loading next page"}
      className="fixed inset-x-0 top-14 bottom-0 z-30 overflow-hidden bg-background"
    >
      <RouteSkeletonContent targetPath={pendingNav.targetPath} />
    </div>
  );
}
