import Link from "next/link";
import { Home, PlusCircle, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16">
      <Card className="text-center">
        <CardHeader className="flex flex-col items-center gap-2 text-center">
          <span className="mb-1 inline-flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchX className="size-6" aria-hidden="true" />
          </span>
          <CardTitle className="text-lg sm:text-xl">Page not found</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            The page you&apos;re looking for doesn&apos;t exist or may have
            moved. Browse active Bangalore flatmate listings instead.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-2">
          <Button asChild size="sm">
            <Link href="/">
              <Home className="size-4" aria-hidden="true" />
              <span>Browse listings</span>
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Post a listing</span>
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
