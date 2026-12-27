import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().optional(),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required"),
  AUTH_GOOGLE_ID: z.string().min(1, "AUTH_GOOGLE_ID is required"),
  AUTH_GOOGLE_SECRET: z.string().min(1, "AUTH_GOOGLE_SECRET is required"),
  UPLOADTHING_TOKEN: z.string().min(1, "UPLOADTHING_TOKEN is required"),
  ADMIN_EMAILS: z.string().optional().default(""),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .optional()
    .default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function getPublicEnv(): PublicEnv {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const vercelPreviewUrl = process.env.VERCEL_URL?.trim();

  const resolvedUrl = configuredUrl
    ? configuredUrl
    : vercelProdUrl
      ? `https://${vercelProdUrl}`
      : vercelPreviewUrl
        ? `https://${vercelPreviewUrl}`
        : "http://localhost:3000";

  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: resolvedUrl.replace(/\/+$/, ""),
  });
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
    UPLOADTHING_TOKEN: process.env.UPLOADTHING_TOKEN,
    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
  });
}

export function normalizePostgresConnectionString(
  connectionString: string
): string {
  if (
    !connectionString.startsWith("postgresql://") &&
    !connectionString.startsWith("postgres://")
  ) {
    return connectionString;
  }

  try {
    const url = new URL(connectionString);
    const sslMode = url.searchParams.get("sslmode");
    const useLibpqCompat = url.searchParams.get("uselibpqcompat");

    if (
      useLibpqCompat !== "true" &&
      (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca")
    ) {
      url.searchParams.set("sslmode", "verify-full");
      return url.toString();
    }
  } catch {
    return connectionString;
  }

  return connectionString;
}

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Add your Prisma Postgres connection string to .env.local or .env."
    );
  }
  return normalizePostgresConnectionString(url);
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
      !url.includes("USER:PASSWORD@") &&
      !url.includes("replace-with-") &&
      (url.startsWith("postgresql://") ||
        url.startsWith("postgres://") ||
        url.startsWith("prisma+postgres://") ||
        url.startsWith("prisma://"))
  );
}

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isGoogleAuthConfigured(): boolean {
  const id = process.env.AUTH_GOOGLE_ID?.trim();
  const secret = process.env.AUTH_GOOGLE_SECRET?.trim();
  return Boolean(
    id &&
      secret &&
      !id.startsWith("your-google-") &&
      !secret.startsWith("your-google-")
  );
}

export function isUploadThingConfigured(): boolean {
  const token = process.env.UPLOADTHING_TOKEN?.trim();
  return Boolean(token && !token.startsWith("replace-with-"));
}
