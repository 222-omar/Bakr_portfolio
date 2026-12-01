import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { VideoPlayer } from "@/components/VideoPlayer";
import { site } from "@/data/content";

export const metadata: Metadata = {
  title: "Show Reel",
  description: `Showreel of ${site.name}, ${site.role}.`,
};

export default function ShowreelPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#0f1016]">
      <main className="flex-1 flex flex-col items-center justify-center pt-[96px] sm:pt-[110px] lg:pt-[122px] pb-1 px-4 sm:px-6 min-h-0">
        <div className="w-full max-w-[1100px] mx-auto">
          <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-center text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em] mb-3">
            Show Reel
          </h1>

          <VideoPlayer
            videoUrl={site.showreelVideoUrl}
            fallbackVideoUrl={site.showreelFallbackVideoUrl}
            poster={site.showreelPoster}
            width={site.showreelWidth}
            height={site.showreelHeight}
            maxHeight="min(60dvh, calc(100dvh - 275px))"
            title={`${site.name} Showreel`}
            emptyMessage="Showreel coming soon"
          />
        </div>
      </main>
      <Footer variant="inner" bgClassName="bg-[#0f1016]" />
    </div>
  );
}
