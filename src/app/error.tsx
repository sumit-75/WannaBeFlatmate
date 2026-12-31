"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16">
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-destructive sm:text-lg">
            <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
            <span>Something went wrong</span>
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            We hit an unexpected issue loading this page. Try refreshing or head
            back to the Bangalore feed.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {digest ? (
            <p className="font-mono text-xs text-muted-foreground">
              Reference ID: {digest}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => retry()}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Try again</span>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/">Back to feed</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
