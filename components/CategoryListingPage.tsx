import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { CategoryRouteSlug, ProjectItem } from "@/data/content";

interface CategoryListingPageProps {
  title: string;
  categorySlug: CategoryRouteSlug;
  projects: ProjectItem[];
}

/**
 * Shared listing view for /dop/movies, /dop/commercial, and /dop/video-editing.
 * Matches the reference `.news-mainpage` + `.work-container.inner-work` layout.
 */
export function CategoryListingPage({
  title,
  categorySlug,
  projects,
}: CategoryListingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-black">
      <main className="flex-1 pt-[130px] sm:pt-[165px] lg:pt-[190px] xl:pt-[220px] pb-12 px-4 sm:px-6">
        <div className="max-w-[1140px] mx-auto">
          <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-center text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em]">
            {title}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[28px] mt-[24px] p-[6px]">
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                title={project.title}
                thumbnail={project.thumbnail}
                width={project.width}
                height={project.height}
                href={`/dop/${categorySlug}/${project.slug}`}
                ctaLabel="Watch"
              />
            ))}
          </div>
        </div>
      </main>
      <Footer variant="inner" bgClassName="bg-black" />
    </div>
  );
}
