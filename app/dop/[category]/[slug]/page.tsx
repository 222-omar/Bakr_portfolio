import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { StillGallery } from "@/components/StillGallery";
import { VideoPlayer } from "@/components/VideoPlayer";
import {
  categories,
  categoryList,
  getCategoryBySlug,
  getProjectBySlug,
  site,
} from "@/data/content";

interface ProjectPageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return categoryList.flatMap((cat) =>
    categories[cat.key].map((project) => ({
      category: cat.slug,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const project = getProjectBySlug(category, slug);
  const categoryData = getCategoryBySlug(category);

  if (!project || !categoryData) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: `${project.title} — ${categoryData.meta.title} by ${site.name}.`,
    openGraph: {
      title: `${site.name} - ${project.title}`,
      description: `${project.title} — ${categoryData.meta.title} by ${site.name}.`,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { category, slug } = await params;
  const project = getProjectBySlug(category, slug);
  const categoryData = getCategoryBySlug(category);

  if (!project || !categoryData) {
    notFound();
  }

  const hasCredits = project.credits.length > 0;
  const hasAwards = project.awards.length > 0;
  const hasGallery = project.gallery.filter(Boolean).length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1016]">
      <main className="flex-1 pt-[104px] sm:pt-[120px] lg:pt-[134px] xl:pt-[142px] pb-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          {/* Category heading */}
          <div className="text-center mb-3">
            <Link
              href={`/dop/${categoryData.meta.slug}`}
              className="font-[family-name:var(--font-nixie)] uppercase text-white hover:text-[#e7161c] transition-colors text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em]"
            >
              {categoryData.meta.title}
            </Link>
          </div>

          {/* Zero-crop Video Player */}
          <VideoPlayer
            videoUrl={project.videoUrl}
            fallbackVideoUrl={project.fallbackVideoUrl}
            poster={project.poster}
            width={project.width}
            height={project.height}
            title={project.title}
            emptyMessage="Video coming soon"
          />

          {/* Two-column Credits & Awards block directly above stills */}
          <div
            className={`py-[22px] grid grid-cols-1 gap-8 ${
              hasAwards ? "md:grid-cols-2 md:gap-12" : ""
            }`}
          >
            <div>
              <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-[18px] sm:text-[22px] xl:text-[26px] leading-[28px] mb-2.5">
                {project.title}
                {project.year ? (
                  <span className="ml-2.5 text-white/80">{project.year}</span>
                ) : null}
              </h1>

              {hasCredits && (
                <dl className="font-[family-name:var(--font-nixie)] text-white text-[13px] sm:text-[14px] xl:text-[15px] leading-[22px] tracking-[0.8px] space-y-1">
                  {project.credits.map((credit, idx) => (
                    <div
                      key={`${credit.label}-${idx}`}
                      className="flex flex-wrap gap-x-1.5"
                    >
                      <dt className="inline text-white/85">{credit.label}:</dt>
                      <dd
                        className={`inline ${
                          credit.highlight ? "text-white font-semibold" : "text-white"
                        }`}
                      >
                        {credit.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {hasAwards && (
              <div className="md:justify-self-end md:w-full md:max-w-[480px]">
                <h2 className="font-[family-name:var(--font-nixie)] uppercase text-white text-[18px] sm:text-[22px] xl:text-[26px] leading-[28px] mb-2.5">
                  {project.awardsHeading || "Festivals & Awards"}
                </h2>
                <ul className="font-[family-name:var(--font-nixie)] text-white text-[13px] sm:text-[14px] xl:text-[15px] leading-[22px] tracking-[0.8px] space-y-1">
                  {project.awards.map((award, idx) => (
                    <li key={idx}>* {award}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Stills Gallery */}
        {hasGallery && (
          <StillGallery images={project.gallery} projectTitle={project.title} />
        )}
      </main>

      <Footer variant="inner" bgClassName="bg-[#0f1016]" />
    </div>
  );
}
