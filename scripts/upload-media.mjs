import fs from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { discoverMediaPlan } from "./media-utils.mjs";

const projectRoot = process.cwd();
const isDryRun =
  process.argv.includes("--dry") || process.argv.includes("--dry-run");

/**
 * Loads key=value pairs from `.env.local` without printing secrets.
 */
function loadEnvLocal() {
  const envPath = path.join(projectRoot, ".env.local");
  if (!fs.existsSync(envPath)) {
    return null;
  }

  const env = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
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

function parseCloudinaryUrl(url) {
  const match = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@([^/\s]+)$/);
  if (!match) return null;
  return {
    api_key: match[1].replace(/[<>]/g, ""),
    api_secret: match[2].replace(/[<>]/g, ""),
    cloud_name: match[3].trim(),
  };
}

function configureCloudinary(creds) {
  cloudinary.config({
    cloud_name: creds.cloud_name,
    api_key: creds.api_key,
    api_secret: creds.api_secret,
    secure: true,
  });
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isAccountQuotaError(err) {
  const msg = String(err?.message || err?.error?.message || "").toLowerCase();
  const code = err?.http_code || err?.error?.http_code;
  return (
    code === 420 ||
    code === 429 ||
    msg.includes("credit") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("storage") ||
    msg.includes("plan limit exceeded")
  );
}

async function checkExistingResource(fullPublicId, resourceType) {
  try {
    const res = await cloudinary.api.resource(fullPublicId, {
      resource_type: resourceType,
    });
    return res;
  } catch (err) {
    if (err?.http_code === 404 || err?.error?.http_code === 404) {
      return null;
    }
    throw err;
  }
}

async function getAccountLimits() {
  try {
    const usage = await cloudinary.api.usage();
    return {
      plan: usage?.plan || "Free",
      videoMaxBytes: usage?.media_limits?.video_max_size_bytes || 104_857_600,
      imageMaxBytes: usage?.media_limits?.image_max_size_bytes || 10_485_760,
    };
  } catch {
    return {
      plan: "Free",
      videoMaxBytes: 104_857_600,
      imageMaxBytes: 10_485_760,
    };
  }
}

function uploadLargePromise(filePath, options) {
  return new Promise((resolve, reject) => {
    try {
      const stream = cloudinary.uploader.upload_large(
        filePath,
        options,
        (err, result) => {
          if (err) reject(err);
          else if (result?.error)
            reject(new Error(result.error.message || "Cloudinary upload error"));
          else resolve(result);
        }
      );
      if (stream && typeof stream.on === "function") {
        stream.on("error", (err) => reject(err));
      }
    } catch (err) {
      reject(err);
    }
  });
}

async function findExistingResource(item) {
  const rawBase = path.basename(item.localPath, path.extname(item.localPath));
  const candidates = [
    `${item.cloudinaryFolder}/${item.publicIdBase}`,
    rawBase,
    item.publicIdBase,
  ];
  const tried = new Set();
  for (const id of candidates) {
    if (!id || tried.has(id)) continue;
    tried.add(id);
    const found = await checkExistingResource(id, item.resourceType);
    if (found) return found;
  }
  return null;
}

async function uploadSingleFile(item) {
  const existing = await findExistingResource(item);
  if (existing) {
    return { status: "skipped", resource: existing };
  }

  const options = {
    resource_type: item.resourceType,
    folder: item.cloudinaryFolder,
    public_id: item.publicIdBase,
    use_filename: true,
    unique_filename: false,
    overwrite: false,
    timeout: 0,
  };

  const result =
    item.resourceType === "video"
      ? await uploadLargePromise(item.localPath, {
          ...options,
          chunk_size: 20_000_000,
        })
      : await cloudinary.uploader.upload(item.localPath, options);

  return { status: "uploaded", resource: result };
}

async function main() {
  const { items, warnings } = discoverMediaPlan(projectRoot);

  console.log("=== Detected Media Mapping ===");
  for (const w of warnings) {
    console.log(`[WARN] ${w}`);
  }
  if (items.length === 0) {
    console.log("No local media files found.");
    return;
  }

  for (const [idx, item] of items.entries()) {
    const stat = fs.statSync(item.localPath);
    const targetDesc =
      item.slot === "category"
        ? `category:${item.category} -> "${item.projectTitle}" (${item.projectSlug})`
        : item.slot === "gallery"
        ? `gallery:${item.category}/${item.projectSlug}`
        : `site:${item.slot}`;
    console.log(
      `${String(idx + 1).padStart(2, "0")}. [${item.resourceType}] ${item.relativePath} (${formatMB(
        stat.size
      )}) -> ${item.cloudinaryFolder}/${item.publicIdBase} | ${targetDesc}`
    );
  }

  if (isDryRun) {
    console.log(
      `\nDry run complete (${items.length} files planned). Re-run without --dry to upload.`
    );
    return;
  }

  const env = loadEnvLocal();
  if (!env || !env.CLOUDINARY_URL) {
    console.error(
      "\nERROR: .env.local with CLOUDINARY_URL is missing at the project root. Please create .env.local before uploading."
    );
    process.exit(1);
  }

  const accounts = [parseCloudinaryUrl(env.CLOUDINARY_URL)];
  if (env.CLOUDINARY_FALLBACK_URL) {
    const fallback = parseCloudinaryUrl(env.CLOUDINARY_FALLBACK_URL);
    if (fallback) accounts.push(fallback);
  }

  if (!accounts[0]) {
    console.error(
      "\nERROR: CLOUDINARY_URL in .env.local does not match cloudinary://<key>:<secret>@<cloud_name>."
    );
    process.exit(1);
  }

  let accountIdx = 0;
  configureCloudinary(accounts[accountIdx]);
  let limits = await getAccountLimits();
  console.log(
    `\nStarting upload to Cloudinary cloud "${accounts[accountIdx].cloud_name}" (Plan: ${limits.plan}, Video limit: ${formatMB(limits.videoMaxBytes)}, Image limit: ${formatMB(limits.imageMaxBytes)})...`
  );

  const manifestPath = path.join(projectRoot, "data", "media-manifest.json");
  const prevManifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { entries: [] };
  const prevByPath = new Map(
    (prevManifest.entries || []).map((e) => [e.relativePath, e])
  );

  const entries = [];
  const uploaded = [];
  const skipped = [];
  const failed = [];

  const saveManifest = () => {
    const manifest = {
      generatedAt: new Date().toISOString(),
      entries,
      failed,
    };
    fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  };

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const stat = fs.statSync(item.localPath);
    const fullPublicId = `${item.cloudinaryFolder}/${item.publicIdBase}`;
    const prefix = `[${i + 1}/${items.length}] ${item.relativePath} (${formatMB(
      stat.size
    )})`;

    const maxBytes =
      item.resourceType === "video"
        ? limits.videoMaxBytes
        : limits.imageMaxBytes;
    if (stat.size > maxBytes) {
      const reason = `File too large for Cloudinary ${limits.plan} plan (limit is ${formatMB(
        maxBytes
      )}, file is ${formatMB(stat.size)}) — compress below ${formatMB(
        maxBytes
      )} to upload`;
      console.log(`${prefix} -> FAILED (${reason})`);
      failed.push({
        relativePath: item.relativePath,
        sizeMB: formatMB(stat.size),
        reason,
      });
      saveManifest();
      continue;
    }

    // Check if already recorded in manifest AND verify it still exists on Cloudinary
    const cached = prevByPath.get(item.relativePath);
    if (cached && cached.secureUrl && cached.cloudName) {
      const matchingAccount = accounts.find(
        (a) => a.cloud_name === cached.cloudName
      );
      if (matchingAccount) {
        configureCloudinary(matchingAccount);
        try {
          const existsOnCloud =
            (await checkExistingResource(cached.publicId, cached.resourceType)) ||
            (await findExistingResource(item));
          if (existsOnCloud) {
            configureCloudinary(accounts[accountIdx]);
            console.log(`${prefix} -> SKIPPED (already in Cloudinary)`);
            const entry = {
              ...cached,
              publicId: existsOnCloud.public_id || cached.publicId,
              width: existsOnCloud.width ?? cached.width ?? null,
              height: existsOnCloud.height ?? cached.height ?? null,
              duration: existsOnCloud.duration ?? cached.duration ?? null,
              bytes: existsOnCloud.bytes ?? stat.size,
              secureUrl: existsOnCloud.secure_url || cached.secureUrl,
            };
            entries.push(entry);
            skipped.push(item.relativePath);
            saveManifest();
            continue;
          }
        } catch {
          configureCloudinary(accounts[accountIdx]);
        }
      }
    }

    process.stdout.write(`${prefix} -> uploading... `);

    try {
      let res = await uploadSingleFile(item);
      const activeCloud = accounts[accountIdx].cloud_name;
      console.log(res.status === "skipped" ? "SKIPPED (already exists)" : "UPLOADED");

      const entry = {
        relativePath: item.relativePath,
        slot: item.slot,
        category: item.category,
        categoryKey: item.categoryKey,
        projectTitle: item.projectTitle,
        projectSlug: item.projectSlug,
        resourceType: item.resourceType,
        cloudName: activeCloud,
        publicId: res.resource.public_id || fullPublicId,
        secureUrl: res.resource.secure_url,
        format: res.resource.format || path.extname(item.localPath).slice(1),
        width: res.resource.width ?? null,
        height: res.resource.height ?? null,
        duration: res.resource.duration ?? null,
        bytes: res.resource.bytes ?? stat.size,
      };

      entries.push(entry);
      if (res.status === "skipped") skipped.push(item.relativePath);
      else uploaded.push(item.relativePath);
      saveManifest();
    } catch (err) {
      const reason =
        err?.message || err?.error?.message || "Unknown upload error";

      // If primary account hit quota/credit limit and a fallback account exists, switch & retry once
      if (isAccountQuotaError(err) && accountIdx + 1 < accounts.length) {
        accountIdx += 1;
        configureCloudinary(accounts[accountIdx]);
        limits = await getAccountLimits();
        console.log(
          `\n  [INFO] Switching to fallback Cloudinary cloud "${accounts[accountIdx].cloud_name}" and retrying...`
        );
        try {
          const retryRes = await uploadSingleFile(item);
          console.log(
            `  Retry ${retryRes.status === "skipped" ? "SKIPPED" : "UPLOADED"}`
          );
          const entry = {
            relativePath: item.relativePath,
            slot: item.slot,
            category: item.category,
            categoryKey: item.categoryKey,
            projectTitle: item.projectTitle,
            projectSlug: item.projectSlug,
            resourceType: item.resourceType,
            cloudName: accounts[accountIdx].cloud_name,
            publicId: retryRes.resource.public_id || fullPublicId,
            secureUrl: retryRes.resource.secure_url,
            format:
              retryRes.resource.format || path.extname(item.localPath).slice(1),
            width: retryRes.resource.width ?? null,
            height: retryRes.resource.height ?? null,
            duration: retryRes.resource.duration ?? null,
            bytes: retryRes.resource.bytes ?? stat.size,
          };
          entries.push(entry);
          if (retryRes.status === "skipped") skipped.push(item.relativePath);
          else uploaded.push(item.relativePath);
          saveManifest();
          continue;
        } catch (retryErr) {
          const retryReason =
            retryErr?.message ||
            retryErr?.error?.message ||
            "Unknown retry error";
          console.log(`FAILED (${retryReason})`);
          failed.push({
            relativePath: item.relativePath,
            sizeMB: formatMB(stat.size),
            reason: retryReason,
          });
          saveManifest();
          continue;
        }
      }

      console.log(`FAILED (${reason})`);
      failed.push({
        relativePath: item.relativePath,
        sizeMB: formatMB(stat.size),
        reason,
      });
      saveManifest();
    }
  }

  saveManifest();

  console.log("\n=== Upload Report ===");
  console.log(`Uploaded: ${uploaded.length}`);
  console.log(`Skipped:  ${skipped.length}`);
  console.log(`Failed:   ${failed.length}`);
  if (failed.length > 0) {
    console.log("\nFailed files:");
    for (const f of failed) {
      console.log(`- ${f.relativePath} (${f.sizeMB}): ${f.reason}`);
    }
  }
  console.log(`\nManifest written to data/media-manifest.json`);
}

main().catch((err) => {
  console.error("Fatal error:", err?.message || err);
  process.exit(1);
});
