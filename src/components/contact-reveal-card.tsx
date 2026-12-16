import {
  CheckCircle2,
  ExternalLink,
  Lock,
  MessageCircle,
  Send,
} from "lucide-react";
import type { RevealedListingContact } from "@/lib/listings-queries";
import { CopyInlineButton } from "@/components/copy-inline-button";
import { SignInDialog } from "@/components/sign-in-dialog";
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
  area: string;
  status: string;
  hasWhatsapp: boolean;
  hasTelegram: boolean;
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
  area,
  status,
  hasWhatsapp,
  hasTelegram,
  revealedContact,
  isSignedIn,
  isGoogleConfigured,
}: ContactRevealCardProps) {
  const isFilled = status === "FILLED" || revealedContact?.isFilled === true;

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
              ? "Reach out directly on WhatsApp or Telegram."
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    WhatsApp
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-medium">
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Telegram
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-medium">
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
