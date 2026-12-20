import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Use DIRECT_URL when supplied, otherwise fall back to DATABASE_URL (Prisma Postgres).
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
