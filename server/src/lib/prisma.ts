import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient as SqlitePrismaClient } from "../../generated/prisma/client.js";
import { PrismaClient as PostgresPrismaClient } from "../../generated/prisma-postgres/client.js";
import { config } from "../config.js";

function createPrismaClient(): SqlitePrismaClient {
  if (config.databaseMode === "supabase") {
    const adapter = new PrismaPg({ connectionString: config.databaseUrl });
    return new PostgresPrismaClient({ adapter }) as unknown as SqlitePrismaClient;
  }
  const adapter = new PrismaBetterSqlite3({ url: config.databaseUrl });
  return new SqlitePrismaClient({ adapter });
}

export const prisma = createPrismaClient();
