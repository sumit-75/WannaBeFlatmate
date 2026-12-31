"use client";

import * as React from "react";
import Link from "next/link";
import { LayoutList, Loader2, LogOut, PlusCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { signOutAction } from "@/actions/auth";
import type { CurrentUser } from "@/lib/auth-utils";
import {
  clearPendingNavigation,
  startSigningOutSkeleton,
} from "@/components/navigation-skeleton-overlay";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getInitials(name: string | null, email: string): string {
  const source = name?.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function UserMenu({ user }: { user: CurrentUser }) {
  const initials = getInitials(user.name, user.email);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [isSigningOut, startSignOutTransition] = React.useTransition();
  const signingOutRef = React.useRef(false);

  React.useEffect(() => {
    return () => {
      if (signingOutRef.current) {
        clearPendingNavigation();
      }
    };
  }, []);

  const handleSignOut = () => {
    if (isSigningOut) {
      return;
    }
    signingOutRef.current = true;
    setMenuOpen(false);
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
        signingOutRef.current = false;
        clearPendingNavigation();
        toast.error("Could not sign out. Please try again.");
      }
    });
  };

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={isSigningOut}
          className="gap-2 rounded-full pl-1 pr-2.5"
          aria-label={isSigningOut ? "Signing out" : "Open account menu"}
        >
          {isSigningOut ? (
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-primary">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            </span>
          ) : (
            <Avatar size="sm">
              <AvatarImage
                src={user.image ?? undefined}
                alt={user.name ?? user.email}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          )}
          <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
            {isSigningOut
              ? "Signing out..."
              : (user.name ?? user.email.split("@")[0])}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
          <span className="truncate text-sm font-medium text-foreground">
            {user.name ?? "Flatmate Member"}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/new">
              <PlusCircle className="size-4" />
              <span>Post a listing</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/my-listings">
              <LayoutList className="size-4" />
              <span>My listings</span>
            </Link>
          </DropdownMenuItem>
          {user.role === "ADMIN" ? (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <ShieldCheck className="size-4" />
                <span>Admin moderation</span>
              </Link>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onSelect={(event) => {
            event.preventDefault();
            handleSignOut();
          }}
          className="cursor-pointer"
        >
          {isSigningOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
