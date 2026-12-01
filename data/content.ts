import { generatedMedia } from "./media.generated";

export type CategoryKey = "movies" | "commercial" | "videoEditing";

export type CategoryRouteSlug = "movies" | "commercial" | "video-editing";

export interface CreditLine {
  /** Role label, e.g. "Director", "Director of Photography", "Editors" */
  label: string;
  /** Person or company name */
  value: string;
  /** Optional highlight styling (used for Bakr Hussein's primary credit) */
  highlight?: boolean;
}

export interface AboutImage {
  /** Cloudinary image URL */
  url: string;
  /** Accessible alt description */
  alt: string;
  /** Natural width if known */
  width?: number;
  /** Natural height if known */
  height?: number;
}

export interface ProjectItem {
  /** URL-safe unique slug within the category */
  slug: string;
  /** Display title shown on cards and project detail page */
  title: string;
  /** Release year (optional, shown next to title on project page if set) */
  year?: string;
  /** Category route slug */
  category: CategoryRouteSlug;
  /** Cloudinary image URL for card thumbnail */
  thumbnail: string;
  /** Primary video streaming URL */
  videoUrl: string;
  /** Optional progressive MP4 fallback URL */
  fallbackVideoUrl?: string;
  /** Cloudinary poster image URL for the video player */
  poster: string;
  /** Natural video/thumbnail width in pixels */
  width?: number;
  /** Natural video/thumbnail height in pixels */
  height?: number;
  /** Credit lines shown below the video; empty array hides the credits list */
  credits: CreditLine[];
  /** Custom heading for the awards column (defaults to "Festivals & Awards") */
  awardsHeading?: string;
  /** Optional list of festival selections or awards; empty array hides the section */
  awards: string[];
  /** Still image URLs (Cloudinary); empty array hides the gallery */
  gallery: string[];
}

export interface CategoryMeta {
  key: CategoryKey;
  slug: CategoryRouteSlug;
  title: string;
  description: string;
}

export interface SiteConfig {
  /** Brand / owner name */
  name: string;
  /** Optional image logo path (leave empty to render the styled wordmark) */
  logoUrl: string;
  /** Role displayed under the logo, in the hero subtitle, and in the footer */
  role: string;
  /** Footer copyright line */
  footerText: string;
  /** Contact email used in mailto link */
  email: string;
  /** WhatsApp phone number in international format without '+' */
  whatsappNumber: string;
  /** Full Instagram profile URL */
  instagramUrl: string;
  /** Biography paragraphs shown on Home About teaser and /about */
  aboutParagraphs: string[];
  /** Photos shown on the About page (synced from photo_about) */
  aboutImages: AboutImage[];
  /** Optional Cloudinary background image URL for the About section */
  aboutBackgroundImage: string;
  /** Video URL for /showreel */
  showreelVideoUrl: string;
  /** Progressive MP4 fallback URL for /showreel */
  showreelFallbackVideoUrl: string;
  /** Poster image URL for /showreel */
  showreelPoster: string;
  /** Natural width of showreel video */
  showreelWidth?: number;
  /** Natural height of showreel video */
  showreelHeight?: number;
  /** Video URL for Home hero background (desktop/landscape) */
  heroVideoUrl: string;
  /** Progressive MP4 fallback URL for Home hero background */
  heroFallbackVideoUrl: string;
  /** Poster image URL for Home hero */
  heroPoster: string;
  /** Video URL for Home hero background (mobile/portrait) */
  heroMobileVideoUrl: string;
  /** Progressive MP4 fallback URL for Home mobile hero background */
  heroMobileFallbackVideoUrl: string;
  /** Poster image URL for Home mobile hero */
  heroMobilePoster: string;
  /** Title centered in the Home hero */
  heroTitle: string;
  /** Optional prefix label before heroSubtitleName (leave empty to hide) */
  heroSubtitlePrefix: string;
  /** Subtitle line shown below heroTitle */
  heroSubtitleName: string;
  /** Base site URL for Open Graph metadata */
  siteUrl: string;
  /** SEO / Open Graph site description */
  seoDescription: string;
}

const ROLE = "Videographer & Video Editor";

export const site: SiteConfig = {
  name: "Bakr Hussein",
  logoUrl: "",
  role: ROLE,
  footerText: `@ Bakr Hussein / ${ROLE}`,
  email: "bakrhussein466@gmail.com",
  whatsappNumber: "201093146293",
  instagramUrl: "https://www.instagram.com/bakr.mov?cnvx=MjQ2b2VicXV3emk2",
  aboutParagraphs: [
    "I'm Bakr Hussein, a Videographer and Video Editor specializing in visual storytelling and crafting compelling imagery.",
    "I work across lifestyle, food, real estate, product and podcast content, transforming ideas into visually engaging stories through cinematography, creative shot design and thoughtful post-production.",
    "From concept to final cut, I bring a detail-driven approach to every project, combining lighting, composition, color and editing to create visuals that feel intentional, distinctive and impactful.",
    "I graduated in Radio & TV from the Faculty of Mass Communication in 2025, where I served as the Director of Photography on my graduation film, further shaping my approach to cinematography, lighting and visual storytelling.",
  ],
  aboutImages: generatedMedia.aboutImages,
  aboutBackgroundImage: "",
  showreelVideoUrl: generatedMedia.showreelVideoUrl,
  showreelFallbackVideoUrl: generatedMedia.showreelFallbackVideoUrl,
  showreelPoster: generatedMedia.showreelPoster,
  showreelWidth: generatedMedia.showreelWidth,
  showreelHeight: generatedMedia.showreelHeight,
  heroVideoUrl: generatedMedia.heroVideoUrl,
  heroFallbackVideoUrl: generatedMedia.heroFallbackVideoUrl,
  heroPoster: generatedMedia.heroPoster,
  heroMobileVideoUrl: generatedMedia.heroMobileVideoUrl,
  heroMobileFallbackVideoUrl: generatedMedia.heroMobileFallbackVideoUrl,
  heroMobilePoster: generatedMedia.heroMobilePoster,
  heroTitle: "BAKR HUSSEIN",
  heroSubtitlePrefix: "",
  heroSubtitleName: ROLE,
  siteUrl: "https://bakrhussein.com",
  seoDescription: `Official portfolio of Bakr Hussein, ${ROLE}.`,
};

export const categoryList: CategoryMeta[] = [
  {
    key: "movies",
    slug: "movies",
    title: "Movies",
    description: "Narrative films and cinema videography by Bakr Hussein.",
  },
  {
    key: "commercial",
    slug: "commercial",
    title: "Commercial",
    description: "Commercial campaigns and branded films shot by Bakr Hussein.",
  },
  {
    key: "videoEditing",
    slug: "video-editing",
    title: "Video Editing",
    description: "Video editing and post-production works by Bakr Hussein.",
  },
];

/**
 * Manual per-project overrides keyed by "`<category>/<slug>`".
 * Any fields set here take precedence over `data/media.generated.ts`
 * so running `npm run media:sync` will never overwrite your manual edits.
 */
const projectOverrides: Record<string, Partial<ProjectItem>> = {
  "movies/in-the-presence-of-oblivion": {
    year: "2025",
    credits: [
      { label: "Director", value: "Mostafa Hussein" },
      { label: "Director of Photography", value: "Bakr Hussein", highlight: true },
      { label: "Editors", value: "Bakr Hussein & Mostafa Hussein" },
    ],
    awardsHeading: "Awards",
    awards: [
      "3rd Place, Al Shorouk Short Film Festival",
      "Finalist, FIFO Oujda, Morocco",
    ],
  },
  // Commercial titles
  "commercial/commercial2-food": { title: "Al Hallab Restaurant" },
  "commercial/commercials1-fashion": { title: "Murenzo Fashion" },
  "commercial/commercials4-fasion": { title: "Esca Fashion wear" },
  "commercial/commercials5-winlock": { title: "Winlock Company" },
  "commercial/decor-commericial": { title: "Eurm Interior Studio" },
  // Video Editing titles
  "video-editing/video-edit-jdar": { title: "Jdar company" },
  "video-editing/video-edit-frst-llkhsram": { title: "First Marble" },
  "video-editing/video-edit1-tar7a": { title: "tar7a fashion" },
  "video-editing/video-edit2-bakemyday": { title: "bakemyday Restaurant" },
  "video-editing/video-edit3-kenda": { title: "Kenda fashion" },
  "video-editing/video-edit4-behind-elgzera": { title: "behind the scene" },
  "video-editing/video-edit5-khtwat-alhshw": { title: "Dr.Mahmoud" },
  "video-editing/video-edit6": { title: "murenzo" },
  "video-editing/video-edit7-big-res": { title: "big Restaurant" },
  "video-editing/video-editii-doc": { title: "Dr.Ahmed Omar" },
};

function mergeProjects(list: ProjectItem[]): ProjectItem[] {
  return list.map((item) => {
    const key = `${item.category}/${item.slug}`;
    const override = projectOverrides[key];
    return override ? { ...item, ...override } : item;
  });
}

export const categories: Record<CategoryKey, ProjectItem[]> = {
  movies: mergeProjects(generatedMedia.categories.movies),
  commercial: mergeProjects(generatedMedia.categories.commercial),
  videoEditing: mergeProjects(generatedMedia.categories.videoEditing),
};

/** Helper to look up a category metadata + projects by route slug */
export function getCategoryBySlug(categorySlug: string): {
  meta: CategoryMeta;
  projects: ProjectItem[];
} | null {
  const meta = categoryList.find((c) => c.slug === categorySlug);
  if (!meta) return null;
  return {
    meta,
    projects: categories[meta.key],
  };
}

/** Helper to look up a single project by category route slug and project slug */
export function getProjectBySlug(
  categorySlug: string,
  projectSlug: string
): ProjectItem | null {
  const found = getCategoryBySlug(categorySlug);
  if (!found) return null;
  return found.projects.find((p) => p.slug === projectSlug) ?? null;
}

/** Featured cards for Home "Latest Work" and /dop hub (one per category) */
export function getFeaturedCategories() {
  return categoryList.map((meta) => {
    const firstProject = categories[meta.key][0];
    return {
      categorySlug: meta.slug,
      categoryLabel: meta.title,
      title: firstProject?.title ?? meta.title,
      thumbnail: firstProject?.thumbnail ?? "",
      width: firstProject?.width,
      height: firstProject?.height,
      href: `/dop/${meta.slug}`,
    };
  });
}
