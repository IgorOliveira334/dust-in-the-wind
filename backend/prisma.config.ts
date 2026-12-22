import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations"
  },
  // Prisma 7 requires the connection URL in this config file.
  // Keep generation/typecheck working when no database is present (e.g. CI).
  datasource: {
    url: process.env.DATABASE_URL ?? ""
  }
});
