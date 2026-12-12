// Builds supabase/migrations from the project's database changes so `supabase db push` can apply
// them to an external Supabase project. Run by .github/workflows/supabase-migrations.yml.
// drizzle/migrations stays the source of truth: never edit the generated folder by hand.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const SOURCE = "drizzle/migrations";
const EXTRAS = "supabase/external-setup";
const target = process.argv[2] ?? "supabase/migrations";

const pad = (n) => String(n).padStart(2, "0");
/** 14-digit UTC timestamp, the version format the Supabase CLI expects. */
function versionOf(ms) {
  const d = new Date(ms);
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds())
  );
}

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const used = new Set();
function add(version, name, from) {
  if (used.has(version)) throw new Error(`Two migrations share the version ${version}`);
  used.add(version);
  copyFileSync(from, join(target, `${version}_${name}.sql`));
  console.log(`${version}_${name}.sql  <-  ${from}`);
}

// Setup the external project needs that is not a schema change here (e.g. storage buckets).
for (const file of readdirSync(EXTRAS).filter((f) => f.endsWith(".sql")).sort()) {
  const match = /^(\d{14})_(.+)\.sql$/.exec(file);
  if (!match) throw new Error(`${EXTRAS}/${file} must be named <14-digit version>_<name>.sql`);
  add(match[1], match[2], join(EXTRAS, file));
}

const journal = JSON.parse(readFileSync(join(SOURCE, "meta/_journal.json"), "utf8"));
let previous = "";
for (const entry of [...journal.entries].sort((a, b) => a.idx - b.idx)) {
  // The version comes from the recorded time, so it never changes once a migration exists.
  let version = versionOf(entry.when);
  if (version <= previous) version = String(BigInt(previous) + 1n);
  previous = version;
  add(version, entry.tag.replace(/^\d+_/, ""), join(SOURCE, `${entry.tag}.sql`));
}
