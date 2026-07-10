import { PrismaClient } from '../generated/client'; 
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const prismaClientSingleton = () => {
  const pool = new pg.Pool({ 
    connectionString: process.env.POSTGRES_PRISMA_URL_PRISMA_DATABASE_URL 
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

// 1. Rename the instance to 'db' to match the rest of your app
export const db = globalThis.prismaGlobal ?? prismaClientSingleton();

// 2. Keep the development environment singleton check using 'db'
if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = db;