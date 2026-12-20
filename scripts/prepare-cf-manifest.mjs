import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "out");

function walk(dir, base = "") {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = `${base}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, rel));
    } else if (entry.isFile()) {
      results.push({ rel, full });
    }
  }
  return results;
}

const files = walk(outDir);
const manifest = {};
const byHash = {};

for (const { rel, full } of files) {
  const buf = fs.readFileSync(full);
  const hash = crypto.createHash("sha256").update(buf).digest("hex").slice(0, 32);
  manifest[rel] = { hash, size: buf.length };
  byHash[hash] = {
    path: rel,
    size: buf.length,
    base64: buf.toString("base64"),
  };
}

console.log(JSON.stringify({ fileCount: files.length, totalBytes: files.reduce((s, f) => s + fs.statSync(f.full).size, 0), manifest }, null, 2));
