import { Suspense } from "react";
import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { checkAdminAccess } from "@/lib/auth-utils";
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
  title: "Admin Moderation",
  robots: { index: false, follow: false },
};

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge>Admin</Badge>
          <Badge variant="outline">{access.user.email}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Admin moderation queue
        </h1>
        <p className="text-sm text-muted-foreground">
          Review reported or auto-hidden listings and restore, delete, or ban
          users.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            Moderation controls (Phase 7)
          </CardTitle>
          <CardDescription>
            Admin role guard verified. Reported/hidden listings moderation UI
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

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}
