"use client";

import * as React from "react";
import Image from "next/image";
import { useDropzone } from "@uploadthing/react";
import { AlertCircle, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { MAX_PHOTOS_PER_LISTING } from "@/lib/constants";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MAX_FILE_BYTES = 4 * 1024 * 1024;

interface PhotoUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  isConfigured: boolean;
  disabled?: boolean;
}

export function PhotoUploader({
  value,
  onChange,
  isConfigured,
  disabled = false,
}: PhotoUploaderProps) {
  const [progress, setProgress] = React.useState(0);
  const remainingSlots = Math.max(0, MAX_PHOTOS_PER_LISTING - value.length);

  const { startUpload, isUploading } = useUploadThing("listingPhotos", {
    onUploadProgress: (pct) => {
      setProgress(pct);
    },
    onClientUploadComplete: (res) => {
      const uploadedUrls = res
        .map((item) => item.serverData?.url || item.ufsUrl)
        .filter(Boolean);
      if (uploadedUrls.length > 0) {
        const merged = Array.from(new Set([...value, ...uploadedUrls])).slice(
          0,
          MAX_PHOTOS_PER_LISTING
        );
        onChange(merged);
        toast.success(
          `Uploaded ${uploadedUrls.length} photo${uploadedUrls.length > 1 ? "s" : ""}`
        );
      }
      setProgress(0);
    },
    onUploadError: (error) => {
      setProgress(0);
      toast.error(error.message || "Photo upload failed. Please try again.");
    },
  });

  const handleFiles = React.useCallback(
    async (files: File[]) => {
      if (!isConfigured) {
        toast.error("UploadThing is not configured yet (set UPLOADTHING_TOKEN).");
        return;
      }
      if (disabled || isUploading || remainingSlots <= 0) {
        return;
      }

      const imageFiles = files.filter((file) => file.type.startsWith("image/"));
      if (imageFiles.length === 0) {
        toast.error("Please select image files (JPG, PNG, or WebP).");
        return;
      }

      const oversized = imageFiles.filter((file) => file.size > MAX_FILE_BYTES);
      const validSized = imageFiles.filter(
        (file) => file.size <= MAX_FILE_BYTES
      );
      if (oversized.length > 0) {
        toast.error("Some files exceeded the 4MB limit and were skipped.");
      }
      if (validSized.length === 0) {
        return;
      }

      const clipped = validSized.slice(0, remainingSlots);
      if (validSized.length > remainingSlots) {
        toast.info(
          `Only ${remainingSlots} photo slot${remainingSlots === 1 ? "" : "s"} left (max ${MAX_PHOTOS_PER_LISTING}).`
        );
      }

      await startUpload(clipped);
    },
    [disabled, isConfigured, isUploading, remainingSlots, startUpload]
  );

  const isDropDisabled =
    disabled || !isConfigured || isUploading || remainingSlots <= 0;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      void handleFiles(acceptedFiles);
    },
    multiple: remainingSlots > 1,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
    },
    disabled: isDropDisabled,
  });

  const handleRemove = (indexToRemove: number) => {
    onChange(value.filter((_, idx) => idx !== indexToRemove));
  };

  const rootProps = getRootProps();
  const dropzoneInputProps = getInputProps();

  return (
    <div className="flex flex-col gap-3">
      {!isConfigured ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            <code className="font-mono font-medium">UPLOADTHING_TOKEN</code> is
            not set in <code className="font-mono">.env</code> yet. You can
            still publish listings without photos, or add your UploadThing token
            to enable image uploads.
          </span>
        </div>
      ) : null}

      {value.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {value.map((url, index) => (
            <div
              key={url}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted"
            >
              <Image
                src={url}
                alt={`Listing photo ${index + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, 220px"
                className="object-cover"
              />
              {index === 0 ? (
                <Badge className="absolute top-2 left-2 shadow-xs">
                  Cover
                </Badge>
              ) : null}
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                onClick={() => handleRemove(index)}
                disabled={disabled || isUploading}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-2 right-2 shadow-xs"
              >
                <Trash2 className="size-3" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      ) : null}

      {remainingSlots > 0 ? (
        <div
          {...rootProps}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/20",
            isDropDisabled
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:border-primary/60 hover:bg-muted/40"
          )}
        >
          <input
            {...dropzoneInputProps}
            aria-label="Upload listing photos"
          />
          <div className="inline-flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-5" aria-hidden="true" />
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-medium">
              {isUploading
                ? `Uploading photos (${Math.round(progress)}%)...`
                : isDragActive
                  ? "Drop photos here"
                  : "Drag & drop room photos or choose files"}
            </p>
            <p className="text-xs text-muted-foreground">
              Up to {MAX_PHOTOS_PER_LISTING} photos (4MB max each).{" "}
              {remainingSlots} slot{remainingSlots === 1 ? "" : "s"} remaining.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            tabIndex={-1}
            disabled={isDropDisabled}
          >
            <Upload className="size-3.5" />
            <span>Choose photos</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
