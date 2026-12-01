"use client";

import { useState } from "react";
import { AboutAnimatedBackground } from "@/components/AboutAnimatedBackground";
import { AboutSection } from "@/components/AboutSection";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionItem, SectionScroller } from "@/components/SectionScroller";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getFeaturedCategories, site } from "@/data/content";

export function HomeClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const featuredCategories = getFeaturedCategories();

  const sections: SectionItem[] = [
    {
      id: "hero",
      anchor: "showreel",
      content: (
        <div className="relative w-full min-h-[100dvh] flex flex-col items-center justify-end pb-[120px] sm:pb-[135px] bg-[#0f1015] overflow-hidden text-center">
          {/* Background hero video (landscape on desktop, dedicated vertical reel on mobile) */}
          <VideoPlayer
            variant="background"
            videoUrl={site.heroVideoUrl}
            fallbackVideoUrl={site.heroFallbackVideoUrl}
            poster={site.heroPoster}
            mobileVideoUrl={site.heroMobileVideoUrl}
            mobileFallbackVideoUrl={site.heroMobileFallbackVideoUrl}
            mobilePoster={site.heroMobilePoster}
            title={`${site.heroTitle} background reel`}
          />

          {/* Subtle dark vignette/overlay ensuring text contrast */}
          <div
            className="absolute inset-0 z-[2] pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.22) 45%, rgba(0,0,0,0.75) 100%)",
            }}
          />

          {/* Centered hero film info & animated Scroll Down indicator */}
          <div className="relative z-[10] px-4 flex flex-col items-center">
            <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-[20px] sm:text-[24px] xl:text-[26px] leading-[28px] tracking-[0.06em]">
              {site.heroTitle}
            </h1>
            <p className="font-[family-name:var(--font-nixie)] uppercase text-white/95 text-[13px] sm:text-[16px] xl:text-[18px] leading-[20px] mt-[8px] tracking-[0.04em]">
              {site.heroSubtitlePrefix && (
                <span className="text-[10px] sm:text-[11px] xl:text-[12px] tracking-[0.08em] mr-1.5 opacity-90">
                  {site.heroSubtitlePrefix}
                </span>
              )}
              {site.heroSubtitleName}
            </p>

            <button
              type="button"
              onClick={() => setActiveIndex(1)}
              aria-label="Scroll down to Latest Work"
              className="mt-[48px] sm:mt-[75px] xl:mt-[95px] inline-flex flex-col items-center font-[family-name:var(--font-nixie)] uppercase text-white hover:text-[#e7161c] transition-colors duration-300 text-[11px] sm:text-[13px] xl:text-[14px] leading-[14px] tracking-[0.08em] cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded px-2 py-1"
            >
              <span>scroll Down</span>
              <svg
                viewBox="0 0 16 28"
                className="w-[11px] h-[20px] mt-[12px] stroke-current fill-none animate-scroll-indicator"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="8" y1="1" x2="8" y2="25" />
                <polyline points="2,19 8,26 14,19" />
              </svg>
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "works",
      anchor: "works",
      content: (
        <div className="w-full min-h-[100dvh] bg-[#0f1015] pt-[125px] sm:pt-[150px] lg:pt-[165px] pb-[115px] px-4 sm:px-6">
          <div className="max-w-[1140px] mx-auto">
            <h2 className="font-[family-name:var(--font-nixie)] uppercase text-white text-center text-[17px] sm:text-[19px] xl:text-[20px] leading-[22px] tracking-[0.06em]">
              Latest Work
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[20px] gap-y-[22px] mt-[18px] p-[6px]">
              {featuredCategories.map((item) => (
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
        </div>
      ),
    },
    {
      id: "about",
      anchor: "about",
      content: (
        <div className="relative w-full min-h-[100dvh] bg-[#050508] overflow-hidden">
          <AboutAnimatedBackground backgroundImageUrl={site.aboutBackgroundImage} />
          <div className="relative z-[2]">
            <AboutSection variant="home" />
          </div>
        </div>
      ),
    },
  ];

  return (
    <main>
      <SectionScroller
        sections={sections}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        footer={<Footer variant="overlay" />}
      />
    </main>
  );
}
