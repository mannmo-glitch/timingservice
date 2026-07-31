import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "prisma/schema.prisma");
const targetPath = resolve(root, "prisma/schema.postgresql.generated.prisma");
const source = readFileSync(sourcePath, "utf8");
const postgresSchema = source
  .replace(
    /output\s*=\s*"\.\.\/generated\/prisma"/,
    'output              = "../generated/prisma-postgres"'
  )
  .replace('provider = "sqlite"', 'provider = "postgresql"');

writeFileSync(targetPath, postgresSchema);
const result = spawnSync("npx", ["prisma", "generate", "--schema", targetPath], {
  cwd: root,
  stdio: "inherit",
  env: process.env
});
if (result.status !== 0) process.exit(result.status || 1);
