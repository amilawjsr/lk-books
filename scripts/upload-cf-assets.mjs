import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "out");

const accountId = process.argv[2];
const uploadJwt = process.argv[3];
const bucketsJson = process.argv[4];

if (!accountId || !uploadJwt || !bucketsJson) {
  console.error("Usage: node upload-cf-assets.mjs <accountId> <uploadJwt> <bucketsJson>");
  process.exit(1);
}

const buckets = JSON.parse(bucketsJson);

function walk(dir, base = "") {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = `${base}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, rel));
    else if (entry.isFile()) results.push({ rel, full });
  }
  return results;
}

const byHash = new Map();
for (const { rel, full } of walk(outDir)) {
  const buf = fs.readFileSync(full);
  const hash = crypto.createHash("sha256").update(buf).digest("hex").slice(0, 32);
  byHash.set(hash, { rel, base64: buf.toString("base64") });
}

let completionJwt = uploadJwt;

for (const bucket of buckets) {
  const form = new FormData();
  for (const hash of bucket) {
    const file = byHash.get(hash);
    if (!file) throw new Error(`Missing hash ${hash}`);
    form.append(hash, file.base64);
  }
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/assets/upload?base64=true`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${uploadJwt}` },
      body: form,
    }
  );
  const data = await res.json();
  if (!res.ok || !data.success) {
    console.error("Upload failed:", JSON.stringify(data));
    process.exit(1);
  }
  if (data.result?.jwt) {
    completionJwt = data.result.jwt;
  }
}

console.log(completionJwt);
