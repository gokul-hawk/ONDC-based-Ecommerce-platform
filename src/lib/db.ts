import { PrismaClient } from '@/generated/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb'; // Use @prisma/adapter-pg if you are on Postgres!

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

function createPrismaClient() {
    // 1. Check if we are in a build environment without DB variables
    // This safely short-circuits the initialization during 'npm run build'
    if (process.env.NEXT_PHASE === 'phase-production-build' && !process.env.DATABASE_HOST) {
        console.warn("⚠️ Skipping Prisma initialization during build phase.");
        return null as unknown as PrismaClient; 
    }

    // 2. Create the driver adapter using production env vars
    const adapter = new PrismaMariaDb({
        host: process.env.DATABASE_HOST,
        port: Number(process.env.DATABASE_PORT) || 3306,
        user: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
    });

    // 3. Instantiate the client
    return new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
}

// 4. Export the instance safely using the global singleton pattern
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;