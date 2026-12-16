import Link from "next/link";
import { MapPin, PlusCircle, ShieldAlert, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_TAGLINE, LISTING_DISCLAIMER } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Phase 3 Ready</Badge>
          <Badge variant="outline">Google OAuth + Protected Routes</Badge>
          <Badge variant="outline">Prisma 7 + Prisma Postgres</Badge>
        </div>
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          Find your Bangalore flatmate without broker spam.
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {APP_TAGLINE}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild>
            <Link href="/new">
              <PlusCircle className="size-4" />
              Post a listing
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/my-listings">Manage my listings</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              All of Bangalore
            </CardTitle>
            <CardDescription>
              Koramangala, Indiranagar, HSR, Whitefield, Bellandur, and more.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Free listings for both &ldquo;I have a room/flat&rdquo; and
            &ldquo;I need a room/flatmate&rdquo;. Public feed arrives in Phase 5.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              Google OAuth &amp; Role Guards
            </CardTitle>
            <CardDescription>
              Protected routes for /new, /my-listings, and /admin.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Sign in with Google from the navbar button or dialog to access
            posting and dashboard routes.
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="size-4 text-primary" />
              Safety first
            </CardTitle>
            <CardDescription>Community report moderation</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {LISTING_DISCLAIMER}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
