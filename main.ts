// Quiet Ledger — a tiny offline scoreboard for a list of X post addresses.
// Reads POSTS.json next to this file, validates each address shape, and
// prints a plain summary. Standard library only, no network.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Entry = { url: string; note?: string };

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

const list: Entry[] = Array.isArray(data.posts)
  ? data.posts.filter(
      (p): p is Entry =>
        typeof p === "object" && p !== null && typeof (p as Entry).url === "string",
    )
  : [];

const pattern = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/(\d+)$/;
let valid = 0;
for (const [i, post] of list.entries()) {
  const m = pattern.exec(post.url.trim());
  if (m) {
    valid += 1;
    console.log(`${i + 1}. ok  status ${m[2]}${post.note ? ` — ${post.note}` : ""}`);
  } else {
    console.log(`${i + 1}. bad ${post.url}`);
  }
}
console.log(`Quiet Ledger: ${valid}/${list.length} post addresses look well-formed.`);
if (list.length === 0) console.log("No posts listed yet — add addresses to POSTS.json.");
