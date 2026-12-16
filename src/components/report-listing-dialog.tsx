"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Flag, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { reportListingAction } from "@/actions/listings";
import { cn } from "@/lib/utils";
import {
  REPORT_REASONS,
  reportListingSchema,
  type ReportListingValues,
} from "@/lib/validations/report";
import { SignInDialog } from "@/components/sign-in-dialog";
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
import { FieldLegend, FieldSet } from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

interface ReportListingDialogProps {
  listingId: string;
  isSignedIn: boolean;
  isOwner: boolean;
  alreadyReported: boolean;
  isGoogleConfigured: boolean;
}

export function ReportListingDialog({
  listingId,
  isSignedIn,
  isOwner,
  alreadyReported,
  isGoogleConfigured,
}: ReportListingDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const form = useForm<ReportListingValues>({
    resolver: zodResolver(reportListingSchema),
    mode: "onTouched",
    defaultValues: {
      listingId,
      category: REPORT_REASONS[0],
      details: "",
    },
  });

  if (isOwner) {
    return null;
  }

  if (!isSignedIn) {
    return (
      <SignInDialog
        callbackUrl={`/listing/${listingId}`}
        isGoogleConfigured={isGoogleConfigured}
        triggerLabel="Report"
        triggerVariant="ghost"
        triggerSize="sm"
      />
    );
  }

  if (alreadyReported) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled
        title="You have already reported this listing"
      >
        <CheckCircle2 className="size-4" />
        <span>Reported</span>
      </Button>
    );
  }

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: ReportListingValues) => {
    const result = await reportListingAction(values);

    if (!result.ok) {
      if (result.fieldErrors?.details?.[0]) {
        form.setError("details", {
          type: "server",
          message: result.fieldErrors.details[0],
        });
      }
      toast.error(result.error);
      return;
    }

    setOpen(false);
    form.reset({
      listingId,
      category: REPORT_REASONS[0],
      details: "",
    });

    if (result.data.autoHidden) {
      toast.info(
        "Report submitted. This listing reached 3 unique reports and has been hidden for admin review."
      );
    } else {
      toast.success("Report submitted. Thank you for keeping the feed clean.");
    }
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm">
          <Flag className="size-4" />
          <span>Report</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report this listing</DialogTitle>
          <DialogDescription>
            Help keep wannabeflatmate broker-free and safe. Listings with 3
            unique reports are automatically hidden until reviewed.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FieldSet>
                    <FieldLegend variant="label">Reason *</FieldLegend>
                    <div className="flex flex-col gap-1.5">
                      {REPORT_REASONS.map((reason) => {
                        const checked = field.value === reason;
                        return (
                          <label
                            key={reason}
                            className={cn(
                              "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                              checked
                                ? "border-primary bg-primary/5 font-medium"
                                : "border-border hover:bg-muted/50"
                            )}
                          >
                            <input
                              type="radio"
                              name={field.name}
                              value={reason}
                              checked={checked}
                              onChange={() => field.onChange(reason)}
                              disabled={isSubmitting}
                              className="accent-primary"
                            />
                            <span>{reason}</span>
                          </label>
                        );
                      })}
                    </div>
                  </FieldSet>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional details (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      maxLength={500}
                      placeholder="Add any context that helps moderators review faster..."
                      disabled={isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Flag className="size-4" />
                    <span>Submit report</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
