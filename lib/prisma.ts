/**
 * Prisma Client Singleton
 *
 * Prevents multiple Prisma Client instances in development
 * due to Next.js hot-reloading.
 *
 * Uses Prisma 7 driver adapter pattern with PostgreSQL.
 *
 * @see https://www.prisma.io/docs/orm/overview/databases/postgresql
 */

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/app/generated/prisma";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL environment variable is not set");
    }

    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);

    return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
    // If the cached instance is missing new models, force a refresh
    if (globalForPrisma.prisma && (!(globalForPrisma.prisma as any).subject || !(globalForPrisma.prisma as any).schoolYear)) {
        globalForPrisma.prisma = createPrismaClient();
    } else {
        globalForPrisma.prisma = prisma;
    }
}

export default prisma;

// Re-export Prisma namespace for types
export * from "@/app/generated/prisma";
