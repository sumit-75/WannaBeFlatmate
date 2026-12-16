"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, EyeOff, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { markListingStatusByOwnerAction } from "@/actions/listings";
import type { ListingStatus } from "@/types";
import { Button } from "@/components/ui/button";

interface OwnerListingActionsProps {
  listingId: string;
  status: ListingStatus;
  size?: "xs" | "sm" | "default";
  className?: string;
}

export function OwnerListingActions({
  listingId,
  status,
  size = "sm",
  className,
}: OwnerListingActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  if (status === "HIDDEN") {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs text-destructive">
        <EyeOff className="size-3.5 shrink-0" />
        <span>Hidden by moderation — pending admin review</span>
      </div>
    );
  }

  const nextStatus = status === "ACTIVE" ? "FILLED" : "ACTIVE";

  const handleToggle = () => {
    startTransition(async () => {
      const result = await markListingStatusByOwnerAction(
        listingId,
        nextStatus
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        nextStatus === "FILLED"
          ? "Marked as filled and removed from the public feed."
          : "Listing reopened and visible in the feed again."
      );
      router.refresh();
    });
  };

  return (
    <Button
      type="button"
      size={size}
      variant={status === "ACTIVE" ? "outline" : "secondary"}
      onClick={handleToggle}
      disabled={isPending}
      className={className}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : status === "ACTIVE" ? (
        <CheckCircle2 className="size-3.5" />
      ) : (
        <RotateCcw className="size-3.5" />
      )}
      <span>
        {status === "ACTIVE" ? "Mark as filled" : "Reopen listing"}
      </span>
    </Button>
  );
}
