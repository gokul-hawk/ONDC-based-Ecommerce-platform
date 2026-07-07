  import "dotenv/config";
  import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // This will now match the "mysql" provider perfectly
    url: env("POSTGRES_PRISMA_URL_PRISMA_DATABASE_URL") ,
  },  
  });