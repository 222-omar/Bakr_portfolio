import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { getFeaturedCategories, site } from "@/data/content";

export const metadata: Metadata = {
  title: "DOP",
  description: `Director of Photography work by ${site.name} across Movies, Commercial, and Video Editing.`,
};

export default function DopPage() {
  const featured = getFeaturedCategories();

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <main className="flex-1 pt-[130px] sm:pt-[165px] lg:pt-[190px] xl:pt-[220px] pb-12 px-4 sm:px-6">
        <div className="max-w-[1140px] mx-auto">
          <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-center text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em]">
            DOP
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[20px] gap-y-[24px] mt-[24px] p-[6px]">
            {featured.map((item) => (
              <ProjectCard
                key={item.categorySlug}
                title={item.title}
                categoryLabel={item.categoryLabel}
                thumbnail={item.thumbnail}
                width={item.width}
                height={item.height}
                href={item.href}
                ctaLabel="Watch More"
              />
            ))}
          </div>
        </div>
      </main>
      <Footer variant="inner" bgClassName="bg-black" />
    </div>
  );
}
