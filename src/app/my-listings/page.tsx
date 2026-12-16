import { Suspense } from "react";
import Link from "next/link";
import { LayoutList, PlusCircle } from "lucide-react";
import { requireUser } from "@/lib/auth-utils";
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
  title: "My Listings",
};

async function MyListingsContent() {
  const user = await requireUser("/my-listings");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Badge>Authenticated</Badge>
            <Badge variant="outline">{user.email}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My listings
          </h1>
          <p className="text-sm text-muted-foreground">
            Edit, mark as filled, or delete listings posted by{" "}
            {user.name ?? user.email}.
          </p>
        </div>

        <Button asChild size="sm">
          <Link href="/new">
            <PlusCircle className="size-4" />
            Post a listing
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LayoutList className="size-4 text-primary" />
            Owner dashboard (Phase 7)
          </CardTitle>
          <CardDescription>
            Route protection verified. Your listings management table/cards
            will be wired here in Phase 7.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link href="/">Back to feed</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MyListingsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        }
      >
        <MyListingsContent />
      </Suspense>
    </div>
  );
}
