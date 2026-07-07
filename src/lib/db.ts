import { PrismaClient } from "@/generated/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  // If Vercel tries to build statically and env variables aren't injected yet,
  // we handle it gracefully so the build doesn't crash.
  if (process.env.NEXT_PHASE === "phase-production-build" && !process.env.POSTGRES_PRISMA_URL) {
    console.warn("⚠️ Skipping Prisma initialization during static build phase.");
    return null as unknown as PrismaClient;
  }

  const accelerateUrl = process.env.PRISMA_ACCELERATE_URL ?? "";

  return new PrismaClient({
    // Prisma's client options require accelerateUrl in this project setup.
    accelerateUrl,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

// Export the instance safely using the global singleton pattern to prevent 
// active connection leaks during hot-reloading.
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;