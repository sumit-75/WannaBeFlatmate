"use client";

import * as React from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  buildListingAbsoluteUrl,
  buildTwitterShareUrl,
  buildWhatsAppShareUrl,
  type ShareListingInput,
} from "@/lib/seo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShareListingActionsProps {
  listing: ShareListingInput;
  siteUrl: string;
  variant?: "dropdown" | "inline" | "card";
}

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function ShareListingActions({
  listing,
  siteUrl,
  variant = "dropdown",
}: ShareListingActionsProps) {
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const lastAnnouncementRef = React.useRef("");
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const canonicalListingUrl = buildListingAbsoluteUrl(listing.id, siteUrl);
  const twitterHref = buildTwitterShareUrl(listing, canonicalListingUrl);
  const whatsappHref = buildWhatsAppShareUrl(listing, canonicalListingUrl);

  const announceStatus = (baseMessage: string) => {
    const nextMessage =
      baseMessage === lastAnnouncementRef.current
        ? `${baseMessage}\u00A0`
        : baseMessage;
    lastAnnouncementRef.current = nextMessage;
    setAnnouncement(nextMessage);
  };

  const handleCopyLink = async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const browserUrl =
      typeof window !== "undefined"
        ? buildListingAbsoluteUrl(listing.id, window.location.origin)
        : canonicalListingUrl;

    try {
      await navigator.clipboard.writeText(browserUrl);
      setCopied(true);
      announceStatus("Listing link copied");
      toast.success("Listing link copied to clipboard");
    } catch {
      setCopied(false);
      announceStatus("Copy failed");
      toast.error("Could not copy link automatically.");
    }

    timerRef.current = setTimeout(() => {
      setCopied(false);
      setAnnouncement("");
    }, 2000);
  };

  if (variant === "dropdown") {
    return (
      <span className="inline-flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Share2 className="size-4" />
              <span>Share</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                void handleCopyLink();
              }}
            >
              {copied ? (
                <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-4" />
              )}
              <span>{copied ? "Link copied!" : "Copy link"}</span>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <XBrandIcon className="size-4" />
                <span>Share on X</span>
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" />
                <span>Share on WhatsApp</span>
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </span>
    );
  }

  const buttonRow = (
    <div
      className={
        variant === "card"
          ? "grid grid-cols-1 gap-2 sm:grid-cols-3"
          : "flex flex-wrap items-center gap-2"
      }
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleCopyLink}
        className={variant === "card" ? "w-full" : undefined}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )}
        <span>{copied ? "Copied" : "Copy link"}</span>
      </Button>

      <Button
        asChild
        variant="outline"
        size="sm"
        className={variant === "card" ? "w-full" : undefined}
      >
        <a href={twitterHref} target="_blank" rel="noopener noreferrer">
          <XBrandIcon className="size-3.5" />
          <span>Post on X</span>
        </a>
      </Button>

      <Button
        asChild
        variant="outline"
        size="sm"
        className={variant === "card" ? "w-full" : undefined}
      >
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="size-3.5" />
          <span>WhatsApp</span>
        </a>
      </Button>

      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );

  if (variant === "inline") {
    return buttonRow;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Share2 className="size-4 text-primary" />
          Share this listing
        </CardTitle>
        <CardDescription>
          Post on X or Bangalore flatmate groups to get faster replies.
        </CardDescription>
      </CardHeader>
      <CardContent>{buttonRow}</CardContent>
    </Card>
  );
}
