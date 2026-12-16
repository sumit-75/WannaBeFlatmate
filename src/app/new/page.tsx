import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, PlusCircle } from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
import { LISTING_DISCLAIMER } from "@/lib/constants";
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Badge>Authenticated</Badge>
          <Badge variant="outline">{user.email}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Post a listing
        </h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {user.name ?? user.email}. Listings go live immediately.
        </p>
      </div>

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3.5 text-sm text-muted-foreground"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>{LISTING_DISCLAIMER}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlusCircle className="size-4 text-primary" />
            Create listing form (Phase 4)
          </CardTitle>
          <CardDescription>
            Route protection verified. The full React Hook Form + Zod +
            UploadThing listing builder will be added in Phase 4.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link href="/">Back to home</Link>
          </Button>
        </CardContent>
      </Card>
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
            <Skeleton className="h-56 w-full rounded-xl" />
          </div>
        }
      >
        <NewListingContent />
      </Suspense>
    </div>
  );
}
