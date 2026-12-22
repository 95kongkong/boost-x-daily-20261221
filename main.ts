// Boost X daily entry: validate POSTS.json and copy it to the output dir.
// No dependencies. Requires Node 22 or newer (runs TypeScript directly).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function validatePosts(data: unknown): string[] {
  if (typeof data !== "object" || data === null) {
    throw new Error("POSTS.json must be a JSON object");
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length !== 4) {
    throw new Error("POSTS.json must contain exactly 4 posts");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !STATUS_URL.test(post)) {
      throw new Error(`invalid X status URL: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error("POSTS.json posts must be unique");
  }
  return posts as string[];
}

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const posts = validatePosts(JSON.parse(raw));

const payload = JSON.stringify({ posts });

let written = false;
for (const dir of ["/output", join(here, "output")]) {
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "POSTS.json"), payload);
    written = true;
    break;
  } catch {
    // /output may not be writable outside the sandbox; fall back to ./output.
  }
}
if (!written) throw new Error("could not write POSTS.json to any output dir");

console.log("wrote POSTS.json");
