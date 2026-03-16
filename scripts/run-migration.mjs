/**
 * Run migration 003 against Supabase directly via postgres connection.
 *
 * Usage:
 *   DB_PASSWORD=your-db-password node scripts/run-migration.mjs
 *
 * Find your DB password at:
 *   Supabase Dashboard → Settings → Database → Connection string / Password
 */

import pg from "pg";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const { Client } = pg;

const __dir = dirname(fileURLToPath(import.meta.url));
const sqlPath = join(__dir, "../supabase/migrations/003_adapt_and_complete.sql");

const dbPassword = process.env.DB_PASSWORD;
if (!dbPassword) {
  console.error("❌  Set DB_PASSWORD env var before running this script.");
  console.error("    DB_PASSWORD=your-password node scripts/run-migration.mjs");
  console.error("\n    Find it at: Supabase Dashboard → Settings → Database → Password");
  process.exit(1);
}

const connectionString =
  `postgresql://postgres.lnrfynhenmfegswysfnf:${encodeURIComponent(dbPassword)}` +
  `@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });

async function main() {
  console.log("🔗 Connecting to Supabase...");
  await client.connect();
  console.log("✅ Connected.\n");

  const sql = readFileSync(sqlPath, "utf8");
  console.log("▶  Running migration 003...");
  await client.query(sql);
  console.log("✅ Migration 003 complete!\n");

  // Verify key tables
  const { rows } = await client.query(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name;
  `);
  console.log("📋 Public tables now:", rows.map(r => r.table_name).join(", "));

  await client.end();
  console.log("\n🎉 Done. Restart your dev server to pick up the changes.");
}

main().catch((err) => {
  console.error("❌ Migration failed:", err.message);
  client.end().catch(() => {});
  process.exit(1);
});
