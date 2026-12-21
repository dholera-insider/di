import { lstat, readdir, realpath, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve against this checkout, never against the caller's working directory.
const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const flags = new Set(process.argv.slice(2));
const allowedFlags = new Set(["--dry-run", "--runtime"]);
for (const flag of flags) {
  if (!allowedFlags.has(flag)) throw new Error(`Unknown option: ${flag}`);
}

const dryRun = flags.has("--dry-run");
const targets = [".next/cache/webpack", ".next/cache/swc", ".next/cache/eslint"];
if (flags.has("--runtime")) {
  targets.push(".next/cache/images", ".next/cache/fetch-cache");
}

async function statIfExists(target) {
  try {
    return await lstat(target);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

// Check every parent as well as descendants: a cache directory can be a
// symlink or Windows junction, and cleanup must stay inside this checkout.
async function checkedTarget(relative) {
  const target = path.resolve(root, relative);
  if (!target.startsWith(root + path.sep)) throw new Error(`Unsafe cache path: ${target}`);
  let current = root;
  for (const segment of path.relative(root, target).split(path.sep)) {
    current = path.join(current, segment);
    const stat = await statIfExists(current);
    if (!stat) return null;
    if (stat.isSymbolicLink()) throw new Error(`Refusing linked cache path: ${current}`);
  }
  return target;
}

async function measure(target) {
  const stat = await lstat(target);
  if (stat.isSymbolicLink()) throw new Error(`Refusing linked cache entry: ${target}`);
  if (!stat.isDirectory()) return { bytes: stat.size, files: 1 };
  const total = { bytes: 0, files: 0 };
  for (const name of await readdir(target)) {
    const entry = await measure(path.join(target, name));
    total.bytes += entry.bytes;
    total.files += entry.files;
  }
  return total;
}

console.log(dryRun ? "Cache cleanup preview (no files removed)." : "Cleaning disposable caches. Stop the Next.js server before running this command.");
console.log(flags.has("--runtime")
  ? "Including image and CMS data caches; they will be regenerated on demand."
  : "Keeping optimized images and CMS data. Use --runtime to clear them while the server is stopped.");

let totalBytes = 0;
for (const relative of targets) {
  const target = await checkedTarget(relative);
  if (!target) continue;
  const { bytes, files } = await measure(target);
  console.log(`${relative}: ${(bytes / 1024 ** 2).toFixed(2)} MiB (${files} files)`);
  if (!dryRun) await rm(target, { recursive: true, force: true });
  totalBytes += bytes;
}
console.log(`${dryRun ? "Reclaimable" : "Reclaimed"}: ${(totalBytes / 1024 ** 2).toFixed(2)} MiB`);
