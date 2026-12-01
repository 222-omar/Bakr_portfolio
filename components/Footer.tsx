import { site } from "@/data/content";
import { SocialIcons } from "./SocialIcons";

interface FooterProps {
  /** "overlay" pins footer at bottom on desktop home; "inner" flows naturally below page content */
  variant?: "overlay" | "inner";
  /** Background color class for inner pages (e.g. #000000 or #0f1016) */
  bgClassName?: string;
}

export function Footer({
  variant = "inner",
  bgClassName = "bg-black",
}: FooterProps) {
  if (variant === "overlay") {
    return (
      <footer
        className="relative md:fixed bottom-0 left-0 right-0 z-30 pb-5 pt-8 md:pt-6 text-center pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0))",
        }}
      >
        <div className="pointer-events-auto inline-flex flex-col items-center">
          <SocialIcons />
          <p className="font-[family-name:var(--font-nixie)] text-white text-[10px] sm:text-[11px] leading-[12px] uppercase mt-[10px] tracking-[0.04em]">
            {site.footerText}
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer
      className={`relative z-20 pt-[30px] pb-[22px] text-center ${bgClassName}`}
    >
      <SocialIcons />
      <p className="font-[family-name:var(--font-nixie)] text-white text-[10px] sm:text-[11px] leading-[12px] uppercase mt-[10px] tracking-[0.04em]">
        {site.footerText}
      </p>
    </footer>
  );
}
