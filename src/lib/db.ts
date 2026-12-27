import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getDatabaseUrl } from "@/lib/env";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUrl: string | undefined;
};

const TRANSIENT_PRISMA_CODES = new Set(["P1001", "P1002", "P1017", "P2024"]);

function isAccelerateUrl(connectionString: string): boolean {
  return (
    connectionString.startsWith("prisma+postgres://") ||
    connectionString.startsWith("prisma://")
  );
}

export function isDatabaseConnectionError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as { code?: unknown; message?: unknown };
  if (
    typeof record.code === "string" &&
    TRANSIENT_PRISMA_CODES.has(record.code)
  ) {
    return true;
  }

  if (typeof record.message === "string") {
    return /can't reach database server|connection terminated|econnreset|etimedout|enotfound|eai_again/i.test(
      record.message
    );
  }

  return false;
}

function createPrismaClient(connectionString: string): PrismaClient {
  const logLevels: Array<"error" | "warn"> =
    process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"];

  if (isAccelerateUrl(connectionString)) {
    return new PrismaClient({
      accelerateUrl: connectionString,
      log: logLevels,
    });
  }

  const adapter = new PrismaPg(
    {
      connectionString,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 15_000,
      keepAlive: true,
      allowExitOnIdle: true,
    },
    {
      onPoolError(err) {
        console.warn("PostgreSQL pool warning:", err.message);
      },
      onConnectionError(err) {
        console.warn("PostgreSQL connection warning:", err.message);
      },
    }
  );

  return new PrismaClient({
    adapter,
    log: logLevels,
  });
}

export function getPrisma(): PrismaClient {
  const connectionString = getDatabaseUrl();
  if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== connectionString) {
    globalForPrisma.prisma = createPrismaClient(connectionString);
    globalForPrisma.prismaUrl = connectionString;
  }
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
