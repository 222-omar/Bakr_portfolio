import fs from "node:fs";
import path from "node:path";

export const VIDEO_EXTENSIONS = new Set([
  ".mp4",
  ".mov",
  ".m4v",
  ".webm",
  ".mkv",
  ".avi",
]);

export const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
]);

const SYSTEM_DIRS = new Set([
  "app",
  "components",
  "data",
  "public",
  "scripts",
  "node_modules",
  ".next",
  ".git",
  "templete",
  "template",
]);

const ARABIC_MAP = {
  أ: "a",
  إ: "i",
  آ: "a",
  ا: "a",
  ب: "b",
  ت: "t",
  ة: "a",
  ث: "th",
  ج: "g",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "dh",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "d",
  ط: "t",
  ظ: "z",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  و: "w",
  ؤ: "o",
  ي: "y",
  ى: "a",
  ئ: "e",
  ء: "",
};

/**
 * Transliterates Arabic characters and converts any string to clean ASCII kebab-case.
 */
export function toAsciiSlug(input) {
  let out = "";
  for (const ch of input.normalize("NFKD")) {
    if (ARABIC_MAP[ch] !== undefined) {
      out += ARABIC_MAP[ch];
    } else if (/[\u064B-\u065F\u0670]/.test(ch)) {
      // Strip Arabic diacritics
    } else if (/[a-zA-Z0-9]/.test(ch)) {
      out += ch.toLowerCase();
    } else {
      out += "-";
    }
  }
  return out
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "media-item";
}

/**
 * Cleans a filename (without extension) into a human title:
 * replaces underscores & hyphens with spaces, keeps original capitalization.
 */
export function cleanTitleFromFilename(filename) {
  const ext = path.extname(filename);
  const base = filename.slice(0, filename.length - ext.length);
  return base.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Scans candidate root directories (project root, ./media, and parent dir)
 * and discovers all media folders mapped to their portfolio slots.
 */
export function discoverMediaPlan(projectRoot) {
  const searchRoots = [
    projectRoot,
    path.join(projectRoot, "media"),
    path.dirname(projectRoot),
  ];

  const seenDirs = new Set();
  const candidateDirs = [];

  for (const root of searchRoots) {
    if (!fs.existsSync(root)) continue;
    const entries = fs.readdirSync(root, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (SYSTEM_DIRS.has(entry.name.toLowerCase())) continue;
      if (entry.name.startsWith(".")) continue;
      // Only check parent directory if folder specifically matches known media names
      const isParent = root === path.dirname(projectRoot);
      if (isParent && !isKnownMediaFolder(entry.name)) continue;

      const fullPath = path.join(root, entry.name);
      if (!seenDirs.has(fullPath.toLowerCase())) {
        seenDirs.add(fullPath.toLowerCase());
        candidateDirs.push({ name: entry.name, fullPath });
      }
    }
  }

  const items = [];
  const warnings = [];
  const galleryFolders = [];

  // Separate gallery folders (e.g. صور_<name> or photos_<name>) first
  const nonGalleryDirs = [];
  for (const dir of candidateDirs) {
    const galleryMatch = dir.name.match(/^(?:صور|photos|stills)[_\s-]+(.+)$/i);
    if (galleryMatch) {
      galleryFolders.push({
        ...dir,
        projectName: galleryMatch[1].trim(),
      });
    } else {
      nonGalleryDirs.push(dir);
    }
  }

  const listFiles = (dirPath, extSet) => {
    return fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((e) => e.isFile() && extSet.has(path.extname(e.name).toLowerCase()))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  };

  const movieProjectGalleries = new Map();

  for (const dir of nonGalleryDirs) {
    const n = dir.name.toLowerCase();

    if (/^video[_\s-]*edit(ing)?$/i.test(n)) {
      const videos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
      for (const file of videos) {
        const title = cleanTitleFromFilename(file);
        const slug = toAsciiSlug(title);
        items.push({
          slot: "category",
          category: "video-editing",
          categoryKey: "videoEditing",
          projectTitle: title,
          projectSlug: slug,
          resourceType: "video",
          cloudinaryFolder: "bakr/video-editing",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, file),
          relativePath: path.relative(projectRoot, path.join(dir.fullPath, file)),
        });
      }
      continue;
    }

    if (/^commercials?$/i.test(n)) {
      const videos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
      for (const file of videos) {
        const title = cleanTitleFromFilename(file);
        const slug = toAsciiSlug(title);
        items.push({
          slot: "category",
          category: "commercial",
          categoryKey: "commercial",
          projectTitle: title,
          projectSlug: slug,
          resourceType: "video",
          cloudinaryFolder: "bakr/commercial",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, file),
          relativePath: path.relative(projectRoot, path.join(dir.fullPath, file)),
        });
      }
      continue;
    }

    if (/^show[\s_-]*reel$/i.test(n)) {
      const videos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
      if (videos.length > 1) {
        warnings.push(
          `Multiple showreel videos found in "${dir.name}"; using first alphabetically: "${videos[0]}".`
        );
      }
      if (videos[0]) {
        const slug = toAsciiSlug(path.basename(videos[0], path.extname(videos[0])));
        items.push({
          slot: "showreel",
          category: null,
          categoryKey: null,
          projectTitle: "Show Reel",
          projectSlug: "showreel",
          resourceType: "video",
          cloudinaryFolder: "bakr/showreel",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, videos[0]),
          relativePath: path.relative(projectRoot, path.join(dir.fullPath, videos[0])),
        });
      }
      continue;
    }

    if (/^video[\s_-]*backgroun[gd]$/i.test(n) || /^hero$/i.test(n)) {
      const videos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
      const mobileVideos = videos.filter((f) =>
        /(mobile|vertical|portrait)/i.test(f)
      );
      const desktopVideos = videos.filter(
        (f) => !/(mobile|vertical|portrait)/i.test(f)
      );

      if (desktopVideos.length > 1) {
        warnings.push(
          `Multiple hero background videos found in "${dir.name}"; using first alphabetically: "${desktopVideos[0]}".`
        );
      }
      if (desktopVideos[0]) {
        const slug = toAsciiSlug(
          path.basename(desktopVideos[0], path.extname(desktopVideos[0]))
        );
        items.push({
          slot: "hero",
          category: null,
          categoryKey: null,
          projectTitle: "Hero Background",
          projectSlug: "hero",
          resourceType: "video",
          cloudinaryFolder: "bakr/hero",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, desktopVideos[0]),
          relativePath: path.relative(
            projectRoot,
            path.join(dir.fullPath, desktopVideos[0])
          ),
        });
      }
      if (mobileVideos[0]) {
        const slug = toAsciiSlug(
          path.basename(mobileVideos[0], path.extname(mobileVideos[0]))
        );
        items.push({
          slot: "hero-mobile",
          category: null,
          categoryKey: null,
          projectTitle: "Hero Background (Mobile)",
          projectSlug: "hero-mobile",
          resourceType: "video",
          cloudinaryFolder: "bakr/hero",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, mobileVideos[0]),
          relativePath: path.relative(
            projectRoot,
            path.join(dir.fullPath, mobileVideos[0])
          ),
        });
      }
      continue;
    }

    if (/^photo[\s_-]*about$/i.test(n) || /^about[\s_-]*photos?$/i.test(n)) {
      const images = listFiles(dir.fullPath, IMAGE_EXTENSIONS);
      for (const file of images) {
        const slug = toAsciiSlug(path.basename(file, path.extname(file)));
        items.push({
          slot: "about",
          category: null,
          categoryKey: null,
          projectTitle: "About Bakr",
          projectSlug: "about",
          resourceType: "image",
          cloudinaryFolder: "bakr/about",
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, file),
          relativePath: path.relative(projectRoot, path.join(dir.fullPath, file)),
        });
      }
      continue;
    }

    if (/^movies?$/i.test(n)) {
      // Optional future `movies/` folder: each video or subfolder inside is a movie project
      const videos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
      for (const file of videos) {
        const title = cleanTitleFromFilename(file);
        const slug = toAsciiSlug(title);
        items.push({
          slot: "category",
          category: "movies",
          categoryKey: "movies",
          projectTitle: title,
          projectSlug: slug,
          resourceType: "video",
          cloudinaryFolder: `bakr/movies/${slug}`,
          publicIdBase: slug,
          localPath: path.join(dir.fullPath, file),
          relativePath: path.relative(projectRoot, path.join(dir.fullPath, file)),
        });
      }
      continue;
    }

    // Any other folder containing videos is treated as a Movies project (e.g. "In the Presence of Oblivion")
    const projectVideos = listFiles(dir.fullPath, VIDEO_EXTENSIONS);
    if (projectVideos.length > 0) {
      const title = dir.name.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
      const slug = toAsciiSlug(title);
      movieProjectGalleries.set(title.toLowerCase(), {
        category: "movies",
        categoryKey: "movies",
        projectTitle: title,
        projectSlug: slug,
      });

      const primaryVideo = projectVideos[0];
      if (projectVideos.length > 1) {
        warnings.push(
          `Multiple videos in movie folder "${dir.name}"; using first alphabetically: "${primaryVideo}".`
        );
      }

      const vidSlug = toAsciiSlug(
        path.basename(primaryVideo, path.extname(primaryVideo))
      );
      items.push({
        slot: "category",
        category: "movies",
        categoryKey: "movies",
        projectTitle: title,
        projectSlug: slug,
        resourceType: "video",
        cloudinaryFolder: `bakr/movies/${slug}`,
        publicIdBase: vidSlug,
        localPath: path.join(dir.fullPath, primaryVideo),
        relativePath: path.relative(
          projectRoot,
          path.join(dir.fullPath, primaryVideo)
        ),
      });
    }
  }

  // Match gallery folders (`صور_<projectName>`) to discovered projects
  for (const gDir of galleryFolders) {
    const key = gDir.projectName.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    const matched =
      movieProjectGalleries.get(key) ??
      items.find(
        (it) =>
          it.slot === "category" &&
          it.projectTitle.toLowerCase() === key
      );

    const targetCategory = matched?.category ?? "movies";
    const targetCategoryKey = matched?.categoryKey ?? "movies";
    const targetTitle = matched?.projectTitle ?? gDir.projectName;
    const targetSlug = matched?.projectSlug ?? toAsciiSlug(targetTitle);

    const images = listFiles(gDir.fullPath, IMAGE_EXTENSIONS);
    for (const file of images) {
      const imgSlug = toAsciiSlug(path.basename(file, path.extname(file)));
      items.push({
        slot: "gallery",
        category: targetCategory,
        categoryKey: targetCategoryKey,
        projectTitle: targetTitle,
        projectSlug: targetSlug,
        resourceType: "image",
        cloudinaryFolder: `bakr/${targetCategory}/${targetSlug}`,
        publicIdBase: imgSlug,
        localPath: path.join(gDir.fullPath, file),
        relativePath: path.relative(projectRoot, path.join(gDir.fullPath, file)),
      });
    }
  }

  return { items, warnings };
}

function isKnownMediaFolder(name) {
  return (
    /^(video[_\s-]*edit(ing)?|commercials?|show[\s_-]*reel|video[\s_-]*backgroun[gd]|hero|photo[\s_-]*about|about[\s_-]*photos?|movies?)$/i.test(
      name
    ) ||
    /^(?:صور|photos|stills)[_\s-]+/i.test(name) ||
    /oblivion/i.test(name)
  );
}
