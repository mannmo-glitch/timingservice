import "dotenv/config";
import Database from "better-sqlite3";
import pg from "pg";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../src/config";
import { supabaseAdmin, supabaseConfigured } from "../src/lib/supabase";

if (config.databaseMode !== "supabase") throw new Error("DATABASE_URL 必须使用 Supabase PostgreSQL 连接字串。");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sqlitePath = resolve(root, process.env.LOCAL_SQLITE_PATH || "dev.db");
if (!existsSync(sqlitePath)) throw new Error(`找不到本机数据库：${sqlitePath}`);

const tables = [
  "User", "Customer", "Product", "InventoryLocation", "InventoryUnit", "StockMovement",
  "Quote", "QuoteItem", "Order", "OrderItem", "Page", "PageSection", "AuditLog"
];
const sqlite = new Database(sqlitePath, { readonly: true });
const pool = new pg.Pool({ connectionString: config.databaseUrl });
const client = await pool.connect();

try {
  await client.query("begin");
  for (const table of tables) {
    const sourceExists = sqlite.prepare("select name from sqlite_master where type = 'table' and name = ?").get(table);
    if (!sourceExists) continue;
    const targetExists = await client.query("select to_regclass($1) as name", [`public."${table}"`]);
    if (!targetExists.rows[0]?.name) throw new Error(`Supabase 尚未建立资料表 ${table}，请先执行 db:supabase:push。`);
    const rows = sqlite.prepare(`select * from "${table}"`).all() as Record<string, unknown>[];
    const targetColumns = await client.query(
      "select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = $1",
      [table]
    );
    const types = new Map(targetColumns.rows.map((column) => [column.column_name, column.data_type]));
    for (const row of rows) {
      const columns = Object.keys(row).filter((column) => types.has(column));
      if (!columns.length) continue;
      const values = columns.map((column) => {
        const value = row[column];
        if (types.get(column) === "boolean" && typeof value === "number") return value === 1;
        return value;
      });
      const quoted = columns.map((column) => `"${column}"`).join(", ");
      const parameters = columns.map((_, index) => `$${index + 1}`).join(", ");
      await client.query(`insert into "${table}" (${quoted}) values (${parameters}) on conflict do nothing`, values);
    }
    console.log(`Migrated ${rows.length} rows: ${table}`);
  }
  await client.query("commit");
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  client.release();
  sqlite.close();
}

if (supabaseConfigured && supabaseAdmin) {
  const uploads = resolve(root, "uploads");
  if (existsSync(uploads)) {
    for (const filename of readdirSync(uploads)) {
      const extension = filename.split(".").pop()?.toLowerCase();
      const contentType = extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "image/jpeg";
      const objectPath = `legacy/${filename}`;
      const { error } = await supabaseAdmin.storage.from(config.supabaseStorageBucket).upload(
        objectPath,
        readFileSync(resolve(uploads, filename)),
        { contentType, cacheControl: "31536000", upsert: true }
      );
      if (error) throw error;
      const publicUrl = supabaseAdmin.storage.from(config.supabaseStorageBucket).getPublicUrl(objectPath).data.publicUrl;
      await pool.query('update "Product" set "coverImage" = $1 where "coverImage" = $2', [publicUrl, `/uploads/${filename}`]);
      await pool.query('update "PageSection" set "imageUrl" = $1 where "imageUrl" = $2', [publicUrl, `/uploads/${filename}`]);
      console.log(`Migrated asset: ${filename}`);
    }
  }
}

await pool.end();
console.log("Supabase data migration complete.");
