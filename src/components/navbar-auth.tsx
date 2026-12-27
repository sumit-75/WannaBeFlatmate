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
  const user = await getCurrentUser({
    allowJwtFallbackOnTransientError: true,
  });
  const isGoogleConfigured = isGoogleAuthConfigured();

  return (
    <div className="flex items-center gap-2">
      <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
        <Link href="/new">
          <PlusCircle className="size-4" />
          <span>Post listing</span>
        </Link>
      </Button>

      {user ? (
        <UserMenu user={user} />
      ) : (
        <>
          <SignInDialog isGoogleConfigured={isGoogleConfigured} />
          <Suspense fallback={null}>
            <LoginQueryDialog isGoogleConfigured={isGoogleConfigured} />
          </Suspense>
        </>
      )}

      <MobileNav user={user} isGoogleConfigured={isGoogleConfigured} />
    </div>
  );
}
