import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use Neon direct (non-pooled) connection for CLI migrations when provided.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
