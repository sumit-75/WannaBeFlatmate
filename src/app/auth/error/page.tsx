import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AuthErrorSkeleton } from "@/components/feed-skeletons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Authentication Error",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, { title: string; message: string }> = {
  Banned: {
    title: "Account suspended",
    message:
      "Your account has been suspended by moderation and cannot sign in or post listings.",
  },
  AccessDenied: {
    title: "Access denied",
    message: "You do not have permission to sign in with this account.",
  },
  Configuration: {
    title: "Authentication not configured",
    message:
      "Google OAuth or database configuration is incomplete. Check your .env settings.",
  },
  OAuthAccountNotLinked: {
    title: "Account linking error",
    message:
      "An account with this email already exists using a different sign-in method.",
  },
};

async function AuthErrorContent({
  searchParams,
}: Pick<PageProps<"/auth/error">, "searchParams">) {
  const params = await searchParams;
  const code = typeof params.error === "string" ? params.error : "Default";
  const detail = ERROR_MESSAGES[code] ?? {
    title: "Sign-in failed",
    message:
      "Something went wrong while signing in with Google. Please try again.",
  };

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-destructive sm:text-lg">
          <AlertCircle className="size-5 shrink-0" />
          {detail.title}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          {detail.message}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link href="/">Back to home</Link>
        </Button>
        {code !== "Banned" ? (
          <Button asChild variant="outline" size="sm">
            <Link href="/?login=1">Try signing in again</Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function AuthErrorPage(props: PageProps<"/auth/error">) {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12">
      <Suspense fallback={<AuthErrorSkeleton />}>
        <AuthErrorContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
