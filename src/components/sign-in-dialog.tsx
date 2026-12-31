"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { signInWithGoogleAction } from "@/actions/auth";
import { sanitizeCallbackUrl } from "@/lib/auth-shared";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function GoogleGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.08.72-2.46 1.15-4.225 1.15-3.25 0-6.01-2.19-6.995-5.14H1.01v3.14C3.02 21.13 7.17 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.005 14c-.25-.72-.395-1.5-.395-2.3s.145-1.58.395-2.3V6.26H1.01C.37 7.53 0 8.97 0 11.7s.37 4.17 1.01 5.44L5.005 14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.795 0 3.405.62 4.675 1.835l3.5-3.5C18.075 1.19 15.295 0 12 0 7.17 0 3.02 2.87 1.01 6.86L5.005 10c.985-2.95 3.745-5.25 6.995-5.25Z"
      />
    </svg>
  );
}

interface SignInDialogBodyProps {
  callbackUrl: string;
  isGoogleConfigured: boolean;
}

function SignInDialogBody({
  callbackUrl,
  isGoogleConfigured,
}: SignInDialogBodyProps) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Sign in to {APP_NAME}</DialogTitle>
        <DialogDescription>
          Use your Google account to post flatmate listings, reveal contact
          details, or report suspicious posts.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3 pt-2">
        {!isGoogleConfigured ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              Google OAuth is not configured yet. Set{" "}
              <code className="font-mono font-semibold">AUTH_GOOGLE_ID</code>{" "}
              and{" "}
              <code className="font-mono font-semibold">
                AUTH_GOOGLE_SECRET
              </code>{" "}
              in <code className="font-mono">.env</code> to enable sign-in.
            </div>
          </div>
        ) : null}

        <form action={signInWithGoogleAction}>
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
          <Button
            type="submit"
            size="lg"
            variant="outline"
            className="w-full justify-center gap-2.5 font-medium"
            disabled={!isGoogleConfigured}
          >
            <GoogleGlyph />
            Continue with Google
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Free forever for Bangalore flat hunters. No spam, no brokers.
        </p>
      </div>
    </>
  );
}

interface SignInDialogProps {
  callbackUrl?: string;
  isGoogleConfigured: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
  triggerLabel?: string;
  triggerVariant?: "default" | "outline" | "secondary" | "ghost";
  triggerSize?: "default" | "sm" | "lg";
  triggerClassName?: string;
}

export function SignInDialog({
  callbackUrl = "/",
  isGoogleConfigured,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  hideTrigger = false,
  triggerLabel = "Sign in",
  triggerVariant = "default",
  triggerSize = "sm",
  triggerClassName,
}: SignInDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled
    ? (controlledOnOpenChange ?? (() => {}))
    : setInternalOpen;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {hideTrigger ? null : (
        <DialogTrigger asChild>
          <Button
            variant={triggerVariant}
            size={triggerSize}
            className={triggerClassName}
          >
            <LogIn className="size-4" />
            <span>{triggerLabel}</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <SignInDialogBody
          callbackUrl={sanitizeCallbackUrl(callbackUrl)}
          isGoogleConfigured={isGoogleConfigured}
        />
      </DialogContent>
    </Dialog>
  );
}

export function LoginQueryDialog({
  isGoogleConfigured,
}: {
  isGoogleConfigured: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const shouldOpen = searchParams.get("login") === "1";
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && shouldOpen) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("login");
      nextParams.delete("callbackUrl");
      const queryString = nextParams.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    }
  };

  return (
    <Dialog open={shouldOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <SignInDialogBody
          callbackUrl={callbackUrl}
          isGoogleConfigured={isGoogleConfigured}
        />
      </DialogContent>
    </Dialog>
  );
}
