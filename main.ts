// Entry for make.fun boost-x-daily-20261229-2000 (Node 22, stdlib only).
// The entry is the four X posts in POSTS.json; this program copies that list to
// the house output directory and prints each address it hands in.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

type PostFile = { posts?: unknown };

async function loadAddresses(): Promise<string[]> {
  const raw = await readFile(join(repoRoot, "POSTS.json"), "utf8");
  const data = JSON.parse(raw) as PostFile;
  if (!Array.isArray(data.posts)) {
    return [];
  }
  return data.posts.filter((item): item is string => typeof item === "string");
}

async function run(): Promise<void> {
  const addresses = await loadAddresses();
  if (addresses.length === 0) {
    throw new Error("POSTS.json holds no post addresses");
  }
  await mkdir(outputDir, { recursive: true });
  const payload = JSON.stringify({ posts: addresses }, null, 2) + "\n";
  await writeFile(join(outputDir, "POSTS.json"), payload, "utf8");
  for (const address of addresses) {
    process.stdout.write("handed in " + address + "\n");
  }
}

function statusId(address: string): string {
  const match = /\/status\/(\d+)/.exec(address);
  if (!match) {
    throw new Error("address carries no status id: " + address);
  }
  return match[1] ?? "";
}

const listed = await loadAddresses();
process.stdout.write("entry looks up " + listed.map(statusId).join(",") + "\n");
await run();
