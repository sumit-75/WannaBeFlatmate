"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";
import { sanitizeCallbackUrl } from "@/lib/auth-shared";
import { isGoogleAuthConfigured } from "@/lib/env";

export async function signInWithGoogleAction(formData?: FormData) {
  if (!isGoogleAuthConfigured()) {
    redirect("/auth/error?error=Configuration");
  }

  const rawCallback = formData?.get("callbackUrl");
  const callbackUrl = sanitizeCallbackUrl(
    typeof rawCallback === "string" ? rawCallback : "/"
  );

  try {
    await signIn("google", { redirectTo: callbackUrl });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(`/auth/error?error=${encodeURIComponent(error.type)}`);
    }
    throw error;
  }
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
