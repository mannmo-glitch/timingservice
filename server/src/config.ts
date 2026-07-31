import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes("change"))) {
  throw new Error("Production requires a secure JWT_SECRET.");
}

export const config = {
  port: Number(process.env.PORT || 4180),
  adminOrigin: process.env.ADMIN_ORIGIN || "http://localhost:4174",
  publicOrigin: process.env.PUBLIC_ORIGIN || "http://localhost:4173",
  databaseUrl: process.env.DATABASE_URL || "file:./dev.db",
  jwtSecret: process.env.JWT_SECRET || "local-development-only",
  isProduction
};
