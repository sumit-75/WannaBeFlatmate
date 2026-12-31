"use client";

import * as React from "react";
import Link from "next/link";
import {
  Home,
  LayoutList,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { signOutAction } from "@/actions/auth";
import type { CurrentUser } from "@/lib/auth-utils";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-logo";
import { BrowseFeedLink } from "@/components/browse-feed-link";
import {
  clearPendingNavigation,
  startSigningOutSkeleton,
} from "@/components/navigation-skeleton-overlay";
import { SignInDialog } from "@/components/sign-in-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNav({
  user,
  isGoogleConfigured,
}: {
  user: CurrentUser | null;
  isGoogleConfigured: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [signInOpen, setSignInOpen] = React.useState(false);
  const [isSigningOut, startSignOutTransition] = React.useTransition();
  const userId = user?.id ?? null;
  const prevUserIdRef = React.useRef<string | null>(userId);

  React.useEffect(() => {
    if (prevUserIdRef.current !== null && userId === null) {
      clearPendingNavigation();
    }
    prevUserIdRef.current = userId;
  }, [userId]);

  const handleSignOut = () => {
    if (isSigningOut) {
      return;
    }
    setOpen(false);
    startSigningOutSkeleton();
    startSignOutTransition(async () => {
      try {
        await signOutAction();
      } catch (error) {
        const digest =
          typeof error === "object" && error !== null && "digest" in error
            ? String((error as { digest?: unknown }).digest ?? "")
            : "";
        if (digest.startsWith("NEXT_REDIRECT")) {
          throw error;
        }
        clearPendingNavigation();
        toast.error("Could not sign out. Please try again.");
      }
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          disabled={isSigningOut}
          className="shrink-0 md:hidden"
          aria-label={isSigningOut ? "Signing out" : "Open navigation menu"}
        >
          {isSigningOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto"
      >
        <SheetHeader className="pr-12">
          <SheetTitle className="flex min-w-0 items-center gap-2">
            <BrandLogoMark className="size-7 rounded-md" />
            <BrandWordmark className="truncate text-[13px]" />
          </SheetTitle>
          <SheetDescription>
            Bangalore flatmates &amp; rooms
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-1.5 px-4 text-[13px]">
          <Button asChild variant="ghost" className="justify-start text-[13px]">
            <BrowseFeedLink
              onBeforeScroll={() => setOpen(false)}
              delayBeforeScrollMs={200}
            >
              <Home className="size-4" />
              Browse listings
            </BrowseFeedLink>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="justify-start text-[13px]"
            onClick={() => setOpen(false)}
          >
            <Link href="/new">
              <PlusCircle className="size-4" />
              Post a listing
            </Link>
          </Button>

          {user ? (
            <>
              <Button
                asChild
                variant="ghost"
                className="justify-start text-[13px]"
                onClick={() => setOpen(false)}
              >
                <Link href="/my-listings">
                  <LayoutList className="size-4" />
                  My listings
                </Link>
              </Button>
              {user.role === "ADMIN" ? (
                <Button
                  asChild
                  variant="ghost"
                  className="justify-start text-[13px]"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/admin">
                    <ShieldCheck className="size-4" />
                    Admin moderation
                  </Link>
                </Button>
              ) : null}
              <Separator className="my-2" />
              <div className="break-words px-2 py-1 text-xs text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium text-foreground">
                  {user.name ?? user.email}
                </span>
              </div>
              <Button
                type="button"
                variant="destructive"
                disabled={isSigningOut}
                onClick={handleSignOut}
                className="w-full justify-start text-[13px]"
              >
                {isSigningOut ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="size-4" aria-hidden="true" />
                )}
                <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
              </Button>
            </>
          ) : (
            <>
              <Separator className="my-2" />
              <Button
                type="button"
                size="sm"
                className="w-full justify-center"
                onClick={() => {
                  setOpen(false);
                  setSignInOpen(true);
                }}
              >
                <LogIn className="size-4" aria-hidden="true" />
                <span>Sign in with Google</span>
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>

    {!user ? (
      <SignInDialog
        open={signInOpen}
        onOpenChange={setSignInOpen}
        hideTrigger
        isGoogleConfigured={isGoogleConfigured}
      />
    ) : null}
    </>
  );
}
