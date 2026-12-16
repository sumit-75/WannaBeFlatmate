"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface CopyInlineButtonProps {
  value: string;
  label: string;
  size?: "xs" | "sm" | "icon-xs" | "icon-sm";
}

export function CopyInlineButton({
  value,
  label,
  size = "icon-sm",
}: CopyInlineButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setAnnouncement("Copied");
      toast.success("Copied to clipboard");
    } catch {
      setCopied(false);
      setAnnouncement("Copy failed");
      toast.error("Could not copy automatically. Please copy manually.");
    }

    timerRef.current = setTimeout(() => {
      setCopied(false);
      setAnnouncement("");
    }, 2000);
  };

  return (
    <span className="inline-flex items-center">
      <Button
        type="button"
        variant="outline"
        size={size}
        onClick={handleCopy}
        aria-label={label}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </Button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
