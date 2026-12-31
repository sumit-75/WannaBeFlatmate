"use client";

import * as React from "react";
import Link from "next/link";
import {
  Home,
  LayoutList,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import type { CurrentUser } from "@/lib/auth-utils";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-logo";
import { BrowseFeedLink } from "@/components/browse-feed-link";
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

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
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
              <form action={signOutAction}>
                <Button
                  type="submit"
                  variant="destructive"
                  className="w-full justify-start"
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Separator className="my-2" />
              <SignInDialog
                isGoogleConfigured={isGoogleConfigured}
                triggerLabel="Sign in with Google"
                triggerClassName="w-full justify-center"
              />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
