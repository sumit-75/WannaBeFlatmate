import {
  CheckCircle2,
  ExternalLink,
  Lock,
  MessageCircle,
  Send,
} from "lucide-react";
import type { RevealedListingContact } from "@/lib/listings-queries";
import type { ListingType } from "@/types";
import { CopyInlineButton } from "@/components/copy-inline-button";
import { SignInDialog } from "@/components/sign-in-dialog";
import {
  InstagramIcon,
  LinkedinIcon,
  XBrandIcon,
} from "@/components/social-icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ContactRevealCardProps {
  listingId: string;
  listingTitle: string;
  listingType: ListingType;
  area: string;
  status: string;
  hasWhatsapp: boolean;
  hasTelegram: boolean;
  hasInstagram: boolean;
  hasLinkedin: boolean;
  hasX: boolean;
  revealedContact: RevealedListingContact | null;
  isSignedIn: boolean;
  isGoogleConfigured: boolean;
}

function formatWaHref(
  whatsapp: string,
  title: string,
  area: string
): string {
  const digits = whatsapp.replace(/\D/g, "");
  const text = `Hi! I saw your listing "${title}" (${area}) on wannabeflatmate.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function ContactRevealCard({
  listingId,
  listingTitle,
  listingType,
  area,
  status,
  hasWhatsapp,
  hasTelegram,
  hasInstagram,
  hasLinkedin,
  hasX,
  revealedContact,
  isSignedIn,
  isGoogleConfigured,
}: ContactRevealCardProps) {
  const isFilled = status === "FILLED" || revealedContact?.isFilled === true;
  const hasAnySocial =
    listingType === "SEEKING" && (hasInstagram || hasLinkedin || hasX);

  const socialProfiles = revealedContact
    ? [
        revealedContact.instagram
          ? {
              key: "instagram",
              label: "Instagram",
              display: `@${revealedContact.instagram}`,
              href: `https://instagram.com/${encodeURIComponent(revealedContact.instagram)}`,
              Icon: InstagramIcon,
            }
          : null,
        revealedContact.linkedin
          ? {
              key: "linkedin",
              label: "LinkedIn",
              display: `in/${revealedContact.linkedin}`,
              href: `https://www.linkedin.com/in/${revealedContact.linkedin}`,
              Icon: LinkedinIcon,
            }
          : null,
        revealedContact.xHandle
          ? {
              key: "x",
              label: "X",
              display: `@${revealedContact.xHandle}`,
              href: `https://x.com/${encodeURIComponent(revealedContact.xHandle)}`,
              Icon: XBrandIcon,
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="size-4 text-primary" />
          Contact Poster
        </CardTitle>
        <CardDescription>
          {isFilled
            ? "This listing has already been marked as filled."
            : isSignedIn
              ? hasAnySocial
                ? "Reach out on WhatsApp or Telegram, or check their social profiles."
                : "Reach out directly on WhatsApp or Telegram."
              : hasAnySocial
                ? "Sign in with Google to view WhatsApp, Telegram, or linked social profiles."
                : "Sign in with Google to view WhatsApp or Telegram contact details."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {isFilled ? (
          <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-3 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
            <span>
              Contact details are hidden because this listing is marked as
              filled.
            </span>
          </div>
        ) : !isSignedIn || !revealedContact ? (
          <>
            <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
              {hasWhatsapp ? (
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-1">
                  <MessageCircle className="size-3" />
                  WhatsApp available
                </span>
              ) : null}
              {hasTelegram ? (
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-1">
                  <Send className="size-3" />
                  Telegram available
                </span>
              ) : null}
              {hasInstagram ? (
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-1">
                  <InstagramIcon className="size-3" />
                  Instagram linked
                </span>
              ) : null}
              {hasLinkedin ? (
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-1">
                  <LinkedinIcon className="size-3" />
                  LinkedIn linked
                </span>
              ) : null}
              {hasX ? (
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-1">
                  <XBrandIcon className="size-3" />
                  X linked
                </span>
              ) : null}
            </div>
            <SignInDialog
              callbackUrl={`/listing/${listingId}`}
              isGoogleConfigured={isGoogleConfigured}
              triggerLabel="Login to see contact"
              triggerVariant="default"
              triggerSize="lg"
              triggerClassName="w-full justify-center"
            />
          </>
        ) : (
          <div className="flex flex-col gap-2.5">
            {revealedContact.whatsapp ? (
              <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    WhatsApp
                  </span>
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="break-all font-mono text-xs font-medium">
                      {revealedContact.whatsapp}
                    </span>
                    <CopyInlineButton
                      value={revealedContact.whatsapp}
                      label="Copy WhatsApp number"
                    />
                  </div>
                </div>
                <Button asChild size="sm" className="w-full justify-center">
                  <a
                    href={formatWaHref(
                      revealedContact.whatsapp,
                      listingTitle,
                      area
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="size-4" />
                    <span>Message on WhatsApp</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </div>
            ) : null}

            {revealedContact.telegram ? (
              <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Telegram
                  </span>
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="break-all font-mono text-xs font-medium">
                      @{revealedContact.telegram}
                    </span>
                    <CopyInlineButton
                      value={`@${revealedContact.telegram}`}
                      label="Copy Telegram username"
                    />
                  </div>
                </div>
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="w-full justify-center"
                >
                  <a
                    href={`https://t.me/${revealedContact.telegram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Send className="size-4" />
                    <span>Message on Telegram</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </div>
            ) : null}

            {socialProfiles.length > 0 ? (
              <div className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Social profiles
                </span>
                <div className="flex flex-col gap-1.5">
                  {socialProfiles.map((profile) => {
                    const Icon = profile.Icon;
                    return (
                      <Button
                        key={profile.key}
                        asChild
                        size="sm"
                        variant="outline"
                        className="w-full justify-between px-2.5 font-normal"
                      >
                        <a
                          href={profile.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Icon className="size-3.5 shrink-0 text-primary" />
                            <span className="text-xs font-medium">
                              {profile.label}
                            </span>
                            <span className="truncate font-mono text-xs text-muted-foreground">
                              {profile.display}
                            </span>
                          </span>
                          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                        </a>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" />
          <span>Contact info is only visible to signed-in users.</span>
        </div>
      </CardContent>
    </Card>
  );
}
