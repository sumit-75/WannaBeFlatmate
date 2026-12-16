"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  banUserByAdminAction,
  deleteListingByAdminAction,
  restoreListingByAdminAction,
  unbanUserByAdminAction,
} from "@/actions/admin";
import type { ListingStatus, UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface AdminListingActionsProps {
  listingId: string;
  listingTitle: string;
  listingStatus: ListingStatus;
  reportCount: number;
  ownerId: string;
  ownerName: string | null;
  ownerEmail: string;
  ownerRole: UserRole;
  ownerBanned: boolean;
  currentAdminId: string;
}

export function AdminListingActions({
  listingId,
  listingTitle,
  listingStatus,
  reportCount,
  ownerId,
  ownerName,
  ownerEmail,
  ownerRole,
  ownerBanned,
  currentAdminId,
}: AdminListingActionsProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [banOpen, setBanOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const canRestore =
    !ownerBanned && (listingStatus === "HIDDEN" || reportCount > 0);
  const canBan =
    !ownerBanned && ownerRole !== "ADMIN" && ownerId !== currentAdminId;

  const handleRestore = () => {
    startTransition(async () => {
      const res = await restoreListingByAdminAction(listingId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Listing restored to ACTIVE and reports cleared.");
      router.refresh();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteListingByAdminAction(listingId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDeleteOpen(false);
      toast.success("Listing permanently deleted.");
      router.refresh();
    });
  };

  const handleBan = () => {
    startTransition(async () => {
      const res = await banUserByAdminAction(ownerId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setBanOpen(false);
      toast.success(
        `Banned ${ownerName ?? ownerEmail} and hid all their active listings.`
      );
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="xs"
        variant="secondary"
        disabled={!canRestore || isPending}
        onClick={handleRestore}
        title={
          ownerBanned
            ? "Unban owner before restoring this listing"
            : "Clear reports and restore to public feed"
        }
      >
        {isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RotateCcw className="size-3.5" />
        )}
        <span>
          {listingStatus === "HIDDEN" ? "Restore listing" : "Clear reports"}
        </span>
      </Button>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={isPending}
          >
            <Trash2 className="size-3.5" />
            <span>Delete</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete reported listing?</DialogTitle>
            <DialogDescription>
              This permanently deletes &ldquo;{listingTitle}&rdquo; and all
              associated reports. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDelete}
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              <span>Delete listing</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {canBan ? (
        <Dialog open={banOpen} onOpenChange={setBanOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              size="xs"
              variant="destructive"
              disabled={isPending}
            >
              <Ban className="size-3.5" />
              <span>Ban user</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Ban user?</DialogTitle>
              <DialogDescription>
                Banning <strong>{ownerName ?? ownerEmail}</strong> ({ownerEmail}
                ) will block them from signing in or posting, and immediately
                hide all their active listings.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setBanOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={handleBan}
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Ban className="size-4" />
                )}
                <span>Ban user</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

export function UnbanUserButton({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleUnban = () => {
    startTransition(async () => {
      const res = await unbanUserByAdminAction(userId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Unbanned ${email}.`);
      router.refresh();
    });
  };

  return (
    <Button
      type="button"
      size="xs"
      variant="outline"
      disabled={isPending}
      onClick={handleUnban}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <CheckCircle2 className="size-3.5" />
      )}
      <span>Unban</span>
    </Button>
  );
}
