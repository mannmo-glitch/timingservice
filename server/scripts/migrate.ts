import "dotenv/config";
import Database from "better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsRoot = resolve(root, "prisma/migrations");
const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";
const databasePath = databaseUrl.replace(/^file:/, "").replace(/^\.\//, `${root}/`);
const db = new Database(databasePath);

db.pragma("foreign_keys = ON");
db.exec(`
  CREATE TABLE IF NOT EXISTS "_timing_migrations" (
    "name" TEXT NOT NULL PRIMARY KEY,
    "appliedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const applied = db.prepare('SELECT "name" FROM "_timing_migrations"').all().map((row: any) => row.name);
const migrations = readdirSync(migrationsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const migration of migrations) {
  if (applied.includes(migration)) continue;
  const sql = readFileSync(resolve(migrationsRoot, migration, "migration.sql"), "utf8");
  const apply = db.transaction(() => {
    db.exec(sql);
    db.prepare('INSERT INTO "_timing_migrations" ("name") VALUES (?)').run(migration);
  });
  apply();
  console.log(`Applied migration ${migration}`);
}

db.close();
