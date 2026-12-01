import type { Metadata } from "next";
import { AboutAnimatedBackground } from "@/components/AboutAnimatedBackground";
import { AboutSection } from "@/components/AboutSection";
import { Footer } from "@/components/Footer";
import { site } from "@/data/content";

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name} — ${site.role}.`,
};

export default function AboutPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-black overflow-hidden">
      <AboutAnimatedBackground backgroundImageUrl={site.aboutBackgroundImage} />
      <main className="relative z-[2] flex-1">
        <AboutSection variant="page" />
      </main>
      <div className="relative z-[2]">
        <Footer variant="inner" bgClassName="bg-transparent" />
      </div>
    </div>
  );
}
