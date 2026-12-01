import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { SocialIcons } from "@/components/SocialIcons";
import { site } from "@/data/content";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${site.name} (${site.role}) via email, Instagram, or WhatsApp.`,
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black">
      <main className="flex-1 pt-[130px] sm:pt-[165px] lg:pt-[190px] xl:pt-[220px] pb-10 px-4 sm:px-6">
        <div className="max-w-[1140px] mx-auto text-center">
          <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em]">
            Contact
          </h1>

          <div className="min-h-[40vh] flex flex-col items-center justify-start">
            <div className="mt-[60px] sm:mt-[95px] font-[family-name:var(--font-nixie)] text-white text-[17px] sm:text-[22px] xl:text-[24px] leading-[28px]">
              <p>Feel free to reach out via email:</p>
              <p className="mt-5">
                <a
                  href={`mailto:${site.email}`}
                  className="text-white hover:text-[#e7161c] transition-colors duration-200 break-all focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded px-1"
                >
                  {site.email}
                </a>
              </p>
            </div>

            <div className="mt-[26px]">
              <SocialIcons />
            </div>
          </div>
        </div>
      </main>
      <Footer variant="inner" bgClassName="bg-black" />
    </div>
  );
}
