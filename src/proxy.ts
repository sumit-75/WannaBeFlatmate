import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { isProtectedPath } from "@/lib/auth-shared";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const user = req.auth?.user;
  if (!user) {
    const loginUrl = new URL("/", req.url);
    loginUrl.searchParams.set("login", "1");
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (user.banned) {
    const errorUrl = new URL("/auth/error", req.url);
    errorUrl.searchParams.set("error", "Banned");
    return NextResponse.redirect(errorUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/new/:path*", "/my-listings/:path*", "/admin/:path*"],
};
