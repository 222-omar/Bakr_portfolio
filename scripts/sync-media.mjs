import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const manifestPath = path.join(projectRoot, "data", "media-manifest.json");
const outPath = path.join(projectRoot, "data", "media.generated.ts");

/**
 * Visually verified best frame offsets (in seconds) per project/slot slug,
 * chosen so every card thumbnail & video poster clearly represents the video
 * without dark fades, motion blur, or awkward mid-transition frames.
 */
const CURATED_POSTER_SECONDS = {
  // Site slots
  hero: 20.4,
  "hero-mobile": 20.4,
  showreel: 42.3,

  // Commercial
  "commercial2-food": 23.4,
  "commercials1-fashion": 9,
  "commercials4-fasion": 18.5,
  "commercials5-winlock": 30.1,
  "decor-commericial": 45.2,

  // Video Editing
  kenda: 17.4,
  "video-edit-frst-llkhsram": 34,
  "video-edit-jdar": 14.2,
  "video-edit1-tar7a": 29.3,
  "video-edit2-bakemyday": 7.3,
  "video-edit3-kenda": 20.2,
  "video-edit4-behind-elgzera": 13.3,
  "video-edit5-khtwat-alhshw": 4.1,
  "video-edit6": 4.8,
  "video-edit7-big-res": 26.7,
  "video-editii-doc": 31.7,
};

function buildCloudinaryDeliveryUrl(secureUrl, transform) {
  if (!secureUrl) return "";
  const marker = "/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  const prefix = secureUrl.slice(0, idx + marker.length);
  const rest = secureUrl.slice(idx + marker.length);
  return `${prefix}${transform}/${rest}`;
}

/**
 * Returns the original Cloudinary MP4 URL with `q_auto:good` quality optimization
 * and NO width/crop transformations, preserving exact original dimensions and aspect ratio.
 */
function buildVideoStreamUrl(entry) {
  if (!entry?.secureUrl) return "";
  if (entry.provider === "mux" || entry.secureUrl.includes("stream.mux.com")) {
    return entry.secureUrl;
  }
  return buildCloudinaryDeliveryUrl(entry.secureUrl, "q_auto:good");
}

function getPosterOffsetSeconds(entry) {
  if (entry?.posterTimestamp !== undefined && entry?.posterTimestamp !== null) {
    return entry.posterTimestamp;
  }
  const slug = entry?.projectSlug || entry?.slot;
  if (slug && CURATED_POSTER_SECONDS[slug] !== undefined) {
    return CURATED_POSTER_SECONDS[slug];
  }
  if (entry?.duration && Number.isFinite(entry.duration) && entry.duration > 3) {
    return Number((entry.duration * 0.35).toFixed(1));
  }
  return 3;
}

function buildVideoPosterUrl(entry) {
  if (!entry?.secureUrl) return "";
  const offset = getPosterOffsetSeconds(entry);
  if (entry.provider === "mux" || entry.secureUrl.includes("stream.mux.com")) {
    if (entry.posterUrl) return entry.posterUrl;
    if (entry.muxPlaybackId) {
      return `https://image.mux.com/${entry.muxPlaybackId}/thumbnail.jpg?time=${offset}`;
    }
    return "";
  }
  // Grab exact representative frame at original aspect ratio (no width constraint / no crop)
  const delivered = buildCloudinaryDeliveryUrl(
    entry.secureUrl,
    `so_${offset},f_auto,q_auto`
  );
  return delivered.replace(/\.[a-z0-9]+$/i, ".jpg");
}

function main() {
  if (!fs.existsSync(manifestPath)) {
    console.error(
      "ERROR: data/media-manifest.json not found. Run `npm run media:upload` first."
    );
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const entries = manifest.entries || [];

  const heroEntry = entries.find((e) => e.slot === "hero");
  const heroMobileEntry = entries.find((e) => e.slot === "hero-mobile");
  const showreelEntry = entries.find((e) => e.slot === "showreel");
  const aboutEntries = entries.filter((e) => e.slot === "about");

  const categories = {
    movies: [],
    commercial: [],
    videoEditing: [],
  };

  // Group gallery images by category + projectSlug
  const galleryMap = new Map();
  for (const e of entries) {
    if (e.slot === "gallery") {
      const key = `${e.category}:${e.projectSlug}`;
      if (!galleryMap.has(key)) galleryMap.set(key, []);
      galleryMap
        .get(key)
        .push(buildCloudinaryDeliveryUrl(e.secureUrl, "f_auto,q_auto,w_1600"));
    }
  }

  for (const e of entries) {
    if (e.slot !== "category") continue;
    const key = `${e.category}:${e.projectSlug}`;
    const gallery = galleryMap.get(key) || [];
    const videoUrl = buildVideoStreamUrl(e);
    const framePoster = buildVideoPosterUrl(e);
    const thumbnail = gallery[0] || framePoster;
    const poster = gallery[0] || framePoster;

    const project = {
      slug: e.projectSlug,
      title: e.projectTitle,
      category: e.category,
      thumbnail,
      videoUrl,
      fallbackVideoUrl: e.secureUrl,
      poster,
      width: e.width ?? undefined,
      height: e.height ?? undefined,
      credits: [
        {
          label:
            e.category === "video-editing" ? "Editing by" : "Videography by",
          value: "Bakr Hussein",
          highlight: true,
        },
      ],
      awards: [],
      gallery,
    };

    if (categories[e.categoryKey]) {
      categories[e.categoryKey].push(project);
    }
  }

  const generated = {
    heroVideoUrl: heroEntry ? buildVideoStreamUrl(heroEntry) : "",
    heroFallbackVideoUrl: heroEntry?.secureUrl || "",
    heroPoster: heroEntry ? buildVideoPosterUrl(heroEntry) : "",
    heroMobileVideoUrl: heroMobileEntry
      ? buildVideoStreamUrl(heroMobileEntry)
      : "",
    heroMobileFallbackVideoUrl: heroMobileEntry?.secureUrl || "",
    heroMobilePoster: heroMobileEntry
      ? buildVideoPosterUrl(heroMobileEntry)
      : "",
    showreelVideoUrl: showreelEntry ? buildVideoStreamUrl(showreelEntry) : "",
    showreelFallbackVideoUrl: showreelEntry?.secureUrl || "",
    showreelPoster: showreelEntry ? buildVideoPosterUrl(showreelEntry) : "",
    showreelWidth: showreelEntry?.width ?? undefined,
    showreelHeight: showreelEntry?.height ?? undefined,
    aboutImages: aboutEntries.map((img, i) => ({
      url: buildCloudinaryDeliveryUrl(img.secureUrl, "f_auto,q_auto,w_1400"),
      alt: `Bakr Hussein portrait ${i + 1}`,
      width: img.width || undefined,
      height: img.height || undefined,
    })),
    categories,
  };

  const fileContents = `// AUTO-GENERATED by \`npm run media:sync\` from data/media-manifest.json.
// Do not edit this file directly — override fields in \`data/content.ts\` instead.

import type { AboutImage, CategoryKey, ProjectItem } from "./content";

export interface GeneratedMedia {
  heroVideoUrl: string;
  heroFallbackVideoUrl: string;
  heroPoster: string;
  heroMobileVideoUrl: string;
  heroMobileFallbackVideoUrl: string;
  heroMobilePoster: string;
  showreelVideoUrl: string;
  showreelFallbackVideoUrl: string;
  showreelPoster: string;
  showreelWidth?: number;
  showreelHeight?: number;
  aboutImages: AboutImage[];
  categories: Record<CategoryKey, ProjectItem[]>;
}

export const generatedMedia: GeneratedMedia = ${JSON.stringify(
    generated,
    null,
    2
  )};
`;

  fs.writeFileSync(outPath, fileContents, "utf8");
  console.log(
    `Synced data/media.generated.ts -> Movies: ${categories.movies.length}, Commercial: ${categories.commercial.length}, Video Editing: ${categories.videoEditing.length}, About photos: ${generated.aboutImages.length}`
  );
}

main();
