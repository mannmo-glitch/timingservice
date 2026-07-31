import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";
const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";
const isSupabaseDatabase = databaseUrl.startsWith("postgres");

if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes("change"))) {
  throw new Error("Production requires a secure JWT_SECRET.");
}
if (isSupabaseDatabase && (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY || !process.env.SUPABASE_SECRET_KEY)) {
  throw new Error("Supabase database mode requires SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY.");
}

export const config = {
  port: Number(process.env.PORT || 4180),
  adminOrigin: process.env.ADMIN_ORIGIN || "http://localhost:4174",
  publicOrigin: process.env.PUBLIC_ORIGIN || "http://localhost:4173",
  databaseUrl,
  databaseMode: isSupabaseDatabase ? "supabase" : "sqlite",
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabasePublishableKey: process.env.SUPABASE_PUBLISHABLE_KEY || "",
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || "",
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || "timing-public",
  jwtSecret: process.env.JWT_SECRET || "local-development-only",
  isProduction
};
