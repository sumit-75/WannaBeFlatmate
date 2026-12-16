import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import {
  MAX_ACTIVE_LISTINGS_PER_USER,
  MAX_NEW_LISTINGS_PER_DAY,
} from "@/lib/constants";
import { isUploadThingConfigured } from "@/lib/env";
import { getUserListingQuota } from "@/lib/listings-queries";
import { getBangaloreTodayIso } from "@/lib/validations/listing";
import { CreateListingForm } from "@/components/create-listing-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Post a Listing",
};

async function NewListingContent() {
  const user = await requireUser("/new");
  const uploadConfigured = isUploadThingConfigured();
  const defaultDate = getBangaloreTodayIso();
  const { activeCount, dailyCount } = await getUserListingQuota(user.id);

  const activeLimitReached = activeCount >= MAX_ACTIVE_LISTINGS_PER_USER;
  const dailyLimitReached = dailyCount >= MAX_NEW_LISTINGS_PER_DAY;
  const blockedByQuota = activeLimitReached || dailyLimitReached;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            Active listings: {activeCount}/{MAX_ACTIVE_LISTINGS_PER_USER}
          </Badge>
          <Badge variant="outline">
            Posted today: {dailyCount}/{MAX_NEW_LISTINGS_PER_DAY}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Post a listing
        </h1>
        <p className="text-sm text-muted-foreground">
          Free for Bangalore flat hunters. Goes live instantly and easy to share
          on X and WhatsApp.
        </p>
      </div>

      {blockedByQuota ? (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5" />
              {activeLimitReached
                ? "Active listing limit reached"
                : "Daily posting limit reached"}
            </CardTitle>
            <CardDescription>
              {activeLimitReached
                ? `You already have ${MAX_ACTIVE_LISTINGS_PER_USER} active listings. Mark an older listing as filled or delete it before posting another.`
                : `You have posted ${MAX_NEW_LISTINGS_PER_DAY} listings in the last 24 hours. Please try again later.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/my-listings">Manage my listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <CreateListingForm
        defaultDate={defaultDate}
        isUploadThingConfigured={uploadConfigured}
        disabled={blockedByQuota}
      />
    </div>
  );
}

export default function NewListingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        }
      >
        <NewListingContent />
      </Suspense>
    </div>
  );
}
