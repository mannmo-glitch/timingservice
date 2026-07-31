import "dotenv/config";
import { config } from "../src/config";
import { supabaseAdmin, supabaseConfigured } from "../src/lib/supabase";
import pg from "pg";

if (!supabaseConfigured || !supabaseAdmin) {
  throw new Error("请先设置 SUPABASE_URL、SUPABASE_PUBLISHABLE_KEY 及 SUPABASE_SECRET_KEY。");
}
if (config.databaseMode !== "supabase") throw new Error("DATABASE_URL 必须使用 Supabase PostgreSQL 连接字串。");

const businessTables = [
  "User", "Customer", "Product", "InventoryLocation", "InventoryUnit", "StockMovement",
  "Quote", "QuoteItem", "Order", "OrderItem", "Page", "PageSection", "AuditLog"
];
const pool = new pg.Pool({ connectionString: config.databaseUrl });
for (const table of businessTables) {
  const exists = await pool.query("select to_regclass($1) as name", [`public."${table}"`]);
  if (!exists.rows[0]?.name) continue;
  await pool.query(`alter table "${table}" enable row level security`);
  await pool.query(`revoke all on table "${table}" from anon, authenticated`);
}
await pool.end();
console.log("Enabled RLS and removed direct anon/authenticated access to business tables.");

const bucket = config.supabaseStorageBucket;
const { data: existing } = await supabaseAdmin.storage.getBucket(bucket);
if (!existing) {
  const { error } = await supabaseAdmin.storage.createBucket(bucket, {
    public: true,
    fileSizeLimit: 8 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"]
  });
  if (error) throw error;
  console.log(`Created public Storage bucket: ${bucket}`);
} else {
  console.log(`Storage bucket already exists: ${bucket}`);
}
