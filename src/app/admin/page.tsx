import { Suspense } from "react";
import Link from "next/link";
import {
  Ban,
  ExternalLink,
  EyeOff,
  Flag,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { checkAdminAccess } from "@/lib/auth-utils";
import {
  formatInr,
  formatListingTypeShort,
  formatPostedDate,
  getUserInitials,
} from "@/lib/format";
import {
  getAdminModerationData,
  type AdminModerationListing,
} from "@/lib/listings-queries";
import {
  AdminListingActions,
  UnbanUserButton,
} from "@/components/admin-moderation-actions";
import { AdminQueueSkeleton } from "@/components/feed-skeletons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = {
  title: "Admin Moderation",
  robots: { index: false, follow: false },
};

function ModerationListingCard({
  listing,
  currentAdminId,
}: {
  listing: AdminModerationListing;
  currentAdminId: string;
}) {
  return (
    <Card
      className={
        listing.status === "HIDDEN" ? "border-destructive/40" : undefined
      }
    >
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={
                listing.status === "HIDDEN" ? "destructive" : "secondary"
              }
            >
              {listing.status}
            </Badge>
            <Badge variant="outline">
              <Flag className="size-3" />
              <span>
                {listing.reportCount} report
                {listing.reportCount === 1 ? "" : "s"}
              </span>
            </Badge>
            <Badge variant="outline">
              {formatListingTypeShort(listing.type)}
            </Badge>
          </div>

          <Button asChild size="xs" variant="ghost">
            <Link href={`/listing/${listing.id}`}>
              <span>Inspect</span>
              <ExternalLink className="size-3" />
            </Link>
          </Button>
        </div>

        <CardTitle className="break-words text-base">
          <Link
            href={`/listing/${listing.id}`}
            className="hover:text-primary hover:underline"
          >
            {listing.title}
          </Link>
        </CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {listing.area}
          </span>
          <span>₹{formatInr(listing.rent)}/mo</span>
          <span>Posted {formatPostedDate(listing.createdAt)}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar size="sm">
              <AvatarImage
                src={listing.user.image ?? undefined}
                alt={listing.user.name ?? listing.user.email}
              />
              <AvatarFallback>
                {getUserInitials(listing.user.name, "U")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">
                {listing.user.name ?? "Unnamed User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {listing.user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {listing.user.role === "ADMIN" ? (
              <Badge variant="secondary">Admin</Badge>
            ) : null}
            {listing.user.banned ? (
              <Badge variant="destructive">Banned</Badge>
            ) : null}
          </div>
        </div>

        {listing.reports.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              User reports ({listing.reports.length})
            </p>
            <ul className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-lg border bg-background p-2.5 text-xs">
              {listing.reports.map((rep) => (
                <li
                  key={rep.id}
                  className="flex flex-col gap-0.5 border-b pb-1.5 last:border-b-0 last:pb-0"
                >
                  <span className="break-words font-medium text-foreground">
                    {rep.reason}
                  </span>
                  <span className="break-all text-muted-foreground">
                    By {rep.reporter.name ?? rep.reporter.email} ·{" "}
                    {formatPostedDate(rep.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No active user reports (hidden directly or via user ban).
          </p>
        )}
      </CardContent>

      <Separator />
      <CardFooter className="pt-3">
        <AdminListingActions
          listingId={listing.id}
          listingTitle={listing.title}
          listingStatus={listing.status}
          reportCount={listing.reportCount}
          ownerId={listing.user.id}
          ownerName={listing.user.name}
          ownerEmail={listing.user.email}
          ownerRole={listing.user.role}
          ownerBanned={listing.user.banned}
          currentAdminId={currentAdminId}
        />
      </CardFooter>
    </Card>
  );
}

async function AdminContent() {
  const access = await checkAdminAccess("/admin");

  if (!access.authorized) {
    return (
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="size-5" />
            403 — Admin Access Required
          </CardTitle>
          <CardDescription>
            Signed in as {access.user.email} (role: {access.user.role}). Only
            administrators can access the moderation queue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link href="/">Return to home</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { flaggedListings, bannedUsers } = await getAdminModerationData();
  const hiddenListings = flaggedListings.filter((l) => l.status === "HIDDEN");
  const reportedActiveListings = flaggedListings.filter(
    (l) => l.status !== "HIDDEN" && l.reportCount > 0
  );
  const totalOpenReports = flaggedListings.reduce(
    (sum, item) => sum + item.reportCount,
    0
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Admin</Badge>
          <Badge variant="outline" className="max-w-full truncate">
            {access.user.email}
          </Badge>
        </div>
        <h1 className="font-display text-2xl font-normal tracking-tight sm:text-4xl">
          Moderation queue
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Review reported or auto-hidden listings and restore, delete, or ban
          abusive accounts.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="text-[11px] sm:text-xs">
              Hidden
            </CardDescription>
            <CardTitle className="flex items-center gap-1.5 text-lg sm:text-xl">
              <EyeOff className="size-4 text-destructive" />
              {hiddenListings.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription className="text-[11px] sm:text-xs">
              Reported (Active)
            </CardDescription>
            <CardTitle className="flex items-center gap-1.5 text-lg sm:text-xl">
              <Flag className="size-4 text-primary" />
              {reportedActiveListings.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription className="text-[11px] sm:text-xs">
              Open Reports
            </CardDescription>
            <CardTitle className="text-lg sm:text-xl">
              {totalOpenReports}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription className="text-[11px] sm:text-xs">
              Banned Users
            </CardDescription>
            <CardTitle className="flex items-center gap-1.5 text-lg sm:text-xl">
              <Ban className="size-4 text-destructive" />
              {bannedUsers.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-2 gap-1 p-1 group-data-horizontal/tabs:h-auto sm:inline-flex sm:w-fit sm:p-[3px] sm:group-data-horizontal/tabs:h-8">
          <TabsTrigger
            value="all"
            className="h-auto py-1.5 text-xs sm:h-[calc(100%-1px)] sm:py-0.5 sm:text-sm"
          >
            All flagged ({flaggedListings.length})
          </TabsTrigger>
          <TabsTrigger
            value="hidden"
            className="h-auto py-1.5 text-xs sm:h-[calc(100%-1px)] sm:py-0.5 sm:text-sm"
          >
            Hidden ({hiddenListings.length})
          </TabsTrigger>
          <TabsTrigger
            value="reported"
            className="h-auto py-1.5 text-xs sm:h-[calc(100%-1px)] sm:py-0.5 sm:text-sm"
          >
            Reported ({reportedActiveListings.length})
          </TabsTrigger>
          <TabsTrigger
            value="banned"
            className="h-auto py-1.5 text-xs sm:h-[calc(100%-1px)] sm:py-0.5 sm:text-sm"
          >
            Banned users ({bannedUsers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="pt-4">
          {flaggedListings.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Queue is clean
                </CardTitle>
                <CardDescription>
                  No reported or hidden listings require moderation right now.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {flaggedListings.map((listing) => (
                <ModerationListingCard
                  key={listing.id}
                  listing={listing}
                  currentAdminId={access.user.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="hidden" className="pt-4">
          {hiddenListings.length === 0 ? (
            <Card>
              <CardHeader>
                <CardDescription>No hidden listings.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {hiddenListings.map((listing) => (
                <ModerationListingCard
                  key={listing.id}
                  listing={listing}
                  currentAdminId={access.user.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reported" className="pt-4">
          {reportedActiveListings.length === 0 ? (
            <Card>
              <CardHeader>
                <CardDescription>
                  No active listings with open reports.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {reportedActiveListings.map((listing) => (
                <ModerationListingCard
                  key={listing.id}
                  listing={listing}
                  currentAdminId={access.user.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="banned" className="pt-4">
          {bannedUsers.length === 0 ? (
            <Card>
              <CardHeader>
                <CardDescription>No banned users.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {bannedUsers.map((bannedUser) => (
                <Card key={bannedUser.id} size="sm">
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar size="sm">
                        <AvatarImage
                          src={bannedUser.image ?? undefined}
                          alt={bannedUser.name ?? bannedUser.email}
                        />
                        <AvatarFallback>
                          {getUserInitials(bannedUser.name, "U")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {bannedUser.name ?? "Unnamed User"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {bannedUser.email} · {bannedUser._count.listings}{" "}
                          listing{bannedUser._count.listings === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <UnbanUserButton
                      userId={bannedUser.id}
                      email={bannedUser.email}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense fallback={<AdminQueueSkeleton />}>
        <AdminContent />
      </Suspense>
    </div>
  );
}
