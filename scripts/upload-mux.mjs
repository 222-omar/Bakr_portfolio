import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import { discoverMediaPlan } from "./media-utils.mjs";

const projectRoot = process.cwd();

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const env = {};
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

export function loadMuxCredentials(root = projectRoot) {
  const candidates = [path.join(root, ".env.local"), path.join(root, ".env")];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".env")) {
      candidates.push(path.join(root, entry.name));
    }
  }

  let merged = {};
  for (const file of candidates) {
    merged = { ...merged, ...parseEnvFile(file) };
  }

  if (!merged.MUX_TOKEN_ID || !merged.MUX_TOKEN_SECRET) {
    return null;
  }

  return {
    tokenId: merged.MUX_TOKEN_ID,
    tokenSecret: merged.MUX_TOKEN_SECRET,
  };
}

function muxAuthHeader(creds) {
  const encoded = Buffer.from(`${creds.tokenId}:${creds.tokenSecret}`).toString(
    "base64"
  );
  return `Basic ${encoded}`;
}

async function muxRequest(creds, method, apiPath, body) {
  const res = await fetch(`https://api.mux.com${apiPath}`, {
    method,
    headers: {
      Authorization: muxAuthHeader(creds),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      json?.error?.messages?.join("; ") ||
      json?.error?.type ||
      `Mux API HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json.data;
}

function putFileToSignedUrl(signedUrl, filePath, byteLength) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(signedUrl);
    const req = https.request(
      {
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        port: urlObj.port || 443,
        path: `${urlObj.pathname}${urlObj.search}`,
        method: "PUT",
        headers: {
          "Content-Length": byteLength,
          "Content-Type": "application/octet-stream",
        },
        timeout: 0,
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve();
          } else {
            reject(
              new Error(`Mux storage PUT failed (${res.statusCode}): ${body}`)
            );
          }
        });
      }
    );

    req.setTimeout(0);
    req.on("error", reject);

    const stream = fs.createReadStream(filePath);
    stream.on("error", reject);
    stream.pipe(req);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function extractVideoDimensions(asset) {
  const track = (asset?.tracks || []).find((t) => t.type === "video");
  return {
    width: track?.max_width ?? null,
    height: track?.max_height ?? null,
  };
}

export async function uploadFileToMux(creds, item, existingAssetsMap = null) {
  const passthrough = `${item.cloudinaryFolder}/${item.publicIdBase}`;
  const stat = fs.statSync(item.localPath);

  // Idempotency check against existing Mux assets
  if (existingAssetsMap && existingAssetsMap.has(passthrough)) {
    const asset = existingAssetsMap.get(passthrough);
    const playbackId = asset?.playback_ids?.[0]?.id;
    if (asset.status === "ready" && playbackId) {
      const dims = extractVideoDimensions(asset);
      return {
        status: "skipped",
        asset,
        playbackId,
        ...dims,
        bytes: stat.size,
      };
    }
  }

  const upload = await muxRequest(creds, "POST", "/video/v1/uploads", {
    cors_origin: "*",
    new_asset_settings: {
      playback_policy: ["public"],
      passthrough,
    },
  });

  await putFileToSignedUrl(upload.url, item.localPath, stat.size);

  // Poll upload for asset_id
  let assetId = upload.asset_id;
  while (!assetId) {
    await sleep(2500);
    const u = await muxRequest(creds, "GET", `/video/v1/uploads/${upload.id}`);
    if (u.status === "errored") {
      throw new Error(u.error?.message || "Mux direct upload errored");
    }
    assetId = u.asset_id;
  }

  // Poll asset until ready
  let asset = await muxRequest(creds, "GET", `/video/v1/assets/${assetId}`);
  while (asset.status === "preparing") {
    await sleep(4000);
    asset = await muxRequest(creds, "GET", `/video/v1/assets/${assetId}`);
  }

  if (asset.status === "errored") {
    throw new Error(
      asset.errors?.messages?.join("; ") || "Mux asset processing failed"
    );
  }

  const playbackId = asset.playback_ids?.[0]?.id;
  if (!playbackId) {
    throw new Error("Mux asset is ready but has no public playback ID");
  }

  const dims = extractVideoDimensions(asset);
  return {
    status: "uploaded",
    asset,
    playbackId,
    ...dims,
    bytes: stat.size,
  };
}

export async function fetchMuxAssetsByPassthrough(creds) {
  const map = new Map();
  try {
    const assets = await muxRequest(creds, "GET", "/video/v1/assets?limit=100");
    for (const a of assets || []) {
      if (a.passthrough) {
        map.set(a.passthrough, a);
      }
    }
  } catch {
    // Non-fatal: proceed without cache
  }
  return map;
}

async function runStandalone() {
  const creds = loadMuxCredentials(projectRoot);
  if (!creds) {
    console.error(
      "ERROR: MUX_TOKEN_ID and MUX_TOKEN_SECRET not found in .env.local / .env / *.env."
    );
    process.exit(1);
  }

  const manifestPath = path.join(projectRoot, "data", "media-manifest.json");
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { entries: [], failed: [] };

  const { items } = discoverMediaPlan(projectRoot);
  const existingByPath = new Map(
    (manifest.entries || []).map((e) => [e.relativePath, e])
  );

  // Target every video not yet in entries (e.g. >100 MB videos skipped by Cloudinary)
  const pending = items.filter(
    (item) =>
      item.resourceType === "video" && !existingByPath.has(item.relativePath)
  );

  if (pending.length === 0) {
    console.log("All videos are already uploaded in data/media-manifest.json.");
    return;
  }

  console.log(`Found ${pending.length} video(s) to upload to Mux:`);
  const existingAssetsMap = await fetchMuxAssetsByPassthrough(creds);

  const entries = [...(manifest.entries || [])];
  let remainingFailed = [...(manifest.failed || [])];

  const save = () => {
    fs.writeFileSync(
      manifestPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          entries,
          failed: remainingFailed,
        },
        null,
        2
      ),
      "utf8"
    );
  };

  for (let i = 0; i < pending.length; i++) {
    const item = pending[i];
    const stat = fs.statSync(item.localPath);
    const mb = (stat.size / (1024 * 1024)).toFixed(2);
    process.stdout.write(
      `[${i + 1}/${pending.length}] ${item.relativePath} (${mb} MB) -> Mux uploading... `
    );

    try {
      const res = await uploadFileToMux(creds, item, existingAssetsMap);
      console.log(res.status === "skipped" ? "SKIPPED (already on Mux)" : "UPLOADED");

      entries.push({
        relativePath: item.relativePath,
        slot: item.slot,
        category: item.category,
        categoryKey: item.categoryKey,
        projectTitle: item.projectTitle,
        projectSlug: item.projectSlug,
        resourceType: "video",
        provider: "mux",
        muxAssetId: res.asset.id,
        muxPlaybackId: res.playbackId,
        publicId: `${item.cloudinaryFolder}/${item.publicIdBase}`,
        secureUrl: `https://stream.mux.com/${res.playbackId}.m3u8`,
        posterUrl: `https://image.mux.com/${res.playbackId}/thumbnail.jpg?time=2&width=1280`,
        format: "m3u8",
        width: res.width,
        height: res.height,
        duration: res.asset.duration ?? null,
        bytes: res.bytes,
      });

      remainingFailed = remainingFailed.filter(
        (f) => f.relativePath !== item.relativePath
      );
      save();
    } catch (err) {
      const reason = err?.message || "Unknown Mux upload error";
      console.log(`FAILED (${reason})`);
      remainingFailed = remainingFailed.filter(
        (f) => f.relativePath !== item.relativePath
      );
      remainingFailed.push({
        relativePath: item.relativePath,
        sizeMB: `${mb} MB`,
        reason,
      });
      save();
    }
  }

  console.log("\nMux upload complete. Updated data/media-manifest.json.");
}

// Run if invoked directly from CLI
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))
) {
  runStandalone().catch((err) => {
    console.error("Fatal Mux error:", err?.message || err);
    process.exit(1);
  });
}
