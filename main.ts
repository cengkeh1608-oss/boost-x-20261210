// Boost-X daily entry: hand POSTS.json to the grader unchanged.
// The house reads POSTS.json from the repository itself; this program only
// copies it into the output directory, byte for byte, on every run.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");

// Validate the list shape the house expects: {"posts": [1..4 addresses]}.
// A malformed list fails loudly here instead of at grading time.
const data: unknown = JSON.parse(raw);
if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts list");
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json posts must list 1 to 4 post addresses");
}
for (const p of posts) {
  if (typeof p !== "string" || p.length === 0) {
    throw new Error("POSTS.json posts must all be address strings");
  }
}

// Write a normalized copy: same bytes on every run, whatever the source
// file's whitespace looks like.
const normalized = JSON.stringify({ posts }, null, 2) + "\n";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), normalized);
