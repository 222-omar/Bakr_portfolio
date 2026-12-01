import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/content";

interface LogoProps {
  /** Compact variant for smaller mobile headers */
  compact?: boolean;
  onClick?: () => void;
}

/**
 * Brand wordmark styled after the reference site's wide geometric header logo.
 * To swap for an image logo later, set `site.logoUrl` in `data/content.ts`.
 */
export function Logo({ compact = false, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={`${site.name} — ${site.role}, Home`}
      className="inline-flex flex-col items-center text-center select-none group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c]"
    >
      {site.logoUrl ? (
        <Image
          src={site.logoUrl}
          alt={site.name}
          width={320}
          height={56}
          priority
          className={compact ? "h-8 w-auto object-contain" : "h-10 sm:h-12 w-auto object-contain"}
        />
      ) : (
        <>
          <span
            className={`font-[family-name:var(--font-logo)] uppercase text-white tracking-[0.28em] leading-none transition-colors duration-300 group-hover:text-white/90 ${
              compact
                ? "text-[14px] sm:text-[17px]"
                : "text-[17px] sm:text-[21px] xl:text-[24px]"
            }`}
          >
            Bakr{" "}
            <span className="inline-block">Hussein</span>
          </span>
          <span
            className={`font-[family-name:var(--font-logo)] uppercase text-white/85 leading-none mt-[6px] ${
              compact
                ? "text-[6.5px] tracking-[0.38em]"
                : "text-[7px] sm:text-[8px] tracking-[0.46em]"
            }`}
          >
            {site.role}
          </span>
        </>
      )}
    </Link>
  );
}
