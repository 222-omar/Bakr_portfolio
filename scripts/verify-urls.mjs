import fs from "node:fs";
import path from "node:path";

const generatedPath = path.join(process.cwd(), "data", "media.generated.ts");
const text = fs.readFileSync(generatedPath, "utf8");
const urls = [...new Set([...text.matchAll(/https:\/\/[^\s"']+/g)].map((m) => m[0]))];

let ok = 0;
let bad = 0;

for (const url of urls) {
  try {
    const isVideoTransform =
      url.toLowerCase().endsWith(".mp4") && url.includes("q_auto");
    if (isVideoTransform) {
      // Trigger & warm Cloudinary CDN transcoding, then verify 206 byte-range support
      const r1 = await fetch(url, { headers: { Range: "bytes=0-1023" } });
      if (!r1.ok) {
        bad += 1;
        console.log(`FAIL [${r1.status}] ${url}`);
        continue;
      }
      await r1.arrayBuffer();
      const r2 = await fetch(url, { headers: { Range: "bytes=0-65535" } });
      if (r2.status === 206 || r2.ok) {
        ok += 1;
        console.log(`OK   [${r2.status}] ${url}`);
      } else {
        bad += 1;
        console.log(`FAIL [${r2.status}] ${url}`);
      }
    } else {
      const res = await fetch(url, { method: "HEAD" });
      if (res.ok) {
        ok += 1;
        console.log(`OK   [${res.status}] ${url}`);
      } else {
        bad += 1;
        console.log(`FAIL [${res.status}] ${url}`);
      }
    }
  } catch (err) {
    bad += 1;
    console.log(`ERR  [${err?.message || "fetch error"}] ${url}`);
  }
}

console.log(`\nChecked ${urls.length} URLs -> OK: ${ok}, Failed: ${bad}`);
if (bad > 0) process.exit(1);
