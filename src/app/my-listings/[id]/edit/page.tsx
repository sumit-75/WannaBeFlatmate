import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, EyeOff } from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import { isUploadThingConfigured } from "@/lib/env";
import { getListingForEdit } from "@/lib/listings-queries";
import {
  formatCalendarDate,
  getBangaloreTodayIso,
} from "@/lib/validations/listing";
import { ListingForm } from "@/components/create-listing-form";
import { DeleteListingDialog } from "@/components/delete-listing-dialog";
import { EditListingSkeleton } from "@/components/feed-skeletons";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Edit Listing",
  robots: { index: false, follow: false },
};

async function EditListingContent({
  params,
}: Pick<PageProps<"/my-listings/[id]/edit">, "params">) {
  const { id } = await params;
  const user = await requireUser(`/my-listings/${id}/edit`);
  const listing = await getListingForEdit(id, user.id);

  if (!listing) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/my-listings">
            <ArrowLeft className="size-4" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to My Listings</span>
          </Link>
        </Button>

        <DeleteListingDialog
          listingId={listing.id}
          listingTitle={listing.title}
          redirectTo="/my-listings"
          size="sm"
        />
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-normal tracking-tight sm:text-4xl">
          Edit listing
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Update details, rent, photos, or contact info for your listing.
        </p>
      </div>

      {listing.status === "HIDDEN" ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <EyeOff className="mt-0.5 size-4 shrink-0" />
          <span>
            This listing is currently hidden due to user reports. Saving edits
            updates the details, while an admin must review it before it can be
            restored to the public feed.
          </span>
        </div>
      ) : null}

      <ListingForm
        mode="edit"
        listingId={listing.id}
        defaultDate={getBangaloreTodayIso()}
        isUploadThingConfigured={isUploadThingConfigured()}
        initialValues={{
          type: listing.type,
          title: listing.title,
          description: listing.description,
          area: listing.area,
          rent: listing.rent,
          deposit: listing.deposit,
          roomType: listing.roomType,
          availableFrom: formatCalendarDate(listing.availableFrom),
          genderPreference: listing.genderPreference,
          tags: listing.tags,
          photos: listing.photos,
          whatsapp: listing.whatsapp ?? "",
          telegram: listing.telegram ? `@${listing.telegram}` : "",
          instagram: listing.instagram ? `@${listing.instagram}` : "",
          linkedin: listing.linkedin ? `in/${listing.linkedin}` : "",
          xHandle: listing.xHandle ? `@${listing.xHandle}` : "",
        }}
      />
    </div>
  );
}

export default function EditListingPage(
  props: PageProps<"/my-listings/[id]/edit">
) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Suspense fallback={<EditListingSkeleton />}>
        <EditListingContent params={props.params} />
      </Suspense>
    </div>
  );
}
