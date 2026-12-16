import { Home, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_HANDLE,
  CREATOR_URL,
  LISTING_DISCLAIMER,
} from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Home className="size-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {APP_NAME}
            </span>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Bangalore
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button size="sm" disabled>
              Sign in (Phase 3)
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10">
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Phase 1 Complete</Badge>
            <Badge variant="outline">Next.js 16 + Tailwind v4 + shadcn/ui</Badge>
            <Badge variant="outline">Prisma 7 + Prisma Postgres</Badge>
          </div>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Find your Bangalore flatmate without broker spam.
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground">
            {APP_TAGLINE}
          </p>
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
              &ldquo;I need a room/flatmate&rdquo;.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                Share-ready for X &amp; WhatsApp
              </CardTitle>
              <CardDescription>
                Instant publishing with clean URLs and dynamic Open Graph cards.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Foundation wired with shadcn/ui, dark mode, Prisma 7, and Prisma
              Postgres.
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
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground sm:flex-row">
          <p>{APP_NAME} — Free flatmate &amp; room listings in Bangalore.</p>
          <a
            href={CREATOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            Built by {CREATOR_HANDLE}
          </a>
        </div>
      </footer>
    </div>
  );
}
