import { Suspense } from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-utils";
import { isGoogleAuthConfigured } from "@/lib/env";
import { MobileNav } from "@/components/mobile-nav";
import { LoginQueryDialog, SignInDialog } from "@/components/sign-in-dialog";
import { UserMenu } from "@/components/user-menu";
import { Button } from "@/components/ui/button";

export async function NavbarAuth() {
  const user = await getCurrentUser();
  const isGoogleConfigured = isGoogleAuthConfigured();

  return (
    <div className="flex items-center gap-1.5">
      {user ? (
        <>
          <Button
            asChild
            size="sm"
            className="hidden rounded-full bg-white px-3.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 sm:inline-flex"
          >
            <Link href="/new">
              <PlusCircle className="size-3.5" aria-hidden="true" />
              <span>Post listing</span>
            </Link>
          </Button>
          <UserMenu user={user} />
        </>
      ) : (
        <>
          <SignInDialog
            isGoogleConfigured={isGoogleConfigured}
            triggerVariant="ghost"
            triggerSize="sm"
            triggerClassName="rounded-full px-3 text-xs font-medium text-zinc-200 hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
          />
          <Button
            asChild
            size="sm"
            className="hidden rounded-full bg-white px-3.5 text-xs font-medium text-zinc-950 hover:bg-zinc-200 sm:inline-flex"
          >
            <Link href="/new">
              <span>Post listing</span>
            </Link>
          </Button>
          <Suspense fallback={null}>
            <LoginQueryDialog isGoogleConfigured={isGoogleConfigured} />
          </Suspense>
        </>
      )}

      <MobileNav user={user} isGoogleConfigured={isGoogleConfigured} />
    </div>
  );
}
