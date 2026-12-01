"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface ProjectCardProps {
  title: string;
  href: string;
  thumbnail?: string;
  width?: number;
  height?: number;
  categoryLabel?: string;
  ctaLabel?: "Watch More" | "Watch";
}

/**
 * Portfolio card matching the reference `.work-item` layout:
 * Uniform cinema card frame that fits BOTH vertical (9:16) and widescreen (16:9/2:1)
 * thumbnails completely uncropped (`object-contain` over a subtle ambient backdrop),
 * with title + optional category label on the left and pill CTA button on the right.
 */
export function ProjectCard({
  title,
  href,
  thumbnail = "",
  categoryLabel,
  ctaLabel = "Watch",
}: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(thumbnail) && !imgFailed;

  return (
    <article className="group flex flex-col">
      <Link
        href={href}
        aria-label={`${title}${categoryLabel ? ` — ${categoryLabel}` : ""}`}
        className="relative block w-full h-[220px] sm:h-[245px] lg:h-[260px] overflow-hidden bg-[#0a0b10] border border-white/10 transition-colors duration-300 group-hover:border-white/25 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c]"
      >
        {showImage ? (
          <>
            {/* Ambient blurred cinema backdrop so portrait & widescreen frames sit cleanly */}
            <Image
              src={thumbnail}
              alt=""
              fill
              unoptimized
              aria-hidden="true"
              className="object-cover blur-2xl opacity-30 scale-110 transition-transform duration-500 ease-out group-hover:scale-[1.14]"
            />
            {/* Full uncropped thumbnail */}
            <Image
              src={thumbnail}
              alt={title}
              fill
              unoptimized
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="relative z-[1] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#161822] via-[#0c0d13] to-[#050508] transition-transform duration-500 ease-out group-hover:scale-[1.02]">
            <div className="w-8 h-[1px] bg-white/25 mb-3 transition-colors duration-300 group-hover:bg-[#e7161c]/70" />
            <span className="font-[family-name:var(--font-nixie)] uppercase text-white/80 text-[15px] sm:text-[17px] tracking-[0.14em] leading-snug">
              {title}
            </span>
            <div className="w-8 h-[1px] bg-white/25 mt-3 transition-colors duration-300 group-hover:bg-[#e7161c]/70" />
          </div>
        )}
      </Link>

      <div className="flex items-start justify-between gap-4 mt-[10px]">
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-nixie)] font-semibold uppercase text-white text-[15px] sm:text-[17px] xl:text-[18px] leading-[20px] truncate">
            <Link
              href={href}
              className="hover:text-[#e7161c] transition-colors duration-200 focus:outline-none focus-visible:underline"
            >
              {title}
            </Link>
          </h2>
          {categoryLabel && (
            <h6 className="font-[family-name:var(--font-nixie)] uppercase text-white/85 text-[12px] sm:text-[13px] xl:text-[14px] leading-[16px] mt-[2px]">
              {categoryLabel}
            </h6>
          )}
        </div>

        <Link
          href={href}
          className="shrink-0 inline-flex items-center justify-center border border-white rounded-[10px] px-[10px] py-[4px] font-[family-name:var(--font-nixie)] font-semibold uppercase text-white text-[11px] sm:text-[12px] xl:text-[14px] leading-[16px] whitespace-nowrap transition-colors duration-300 hover:border-[#e7161c] hover:text-[#e7161c] group-hover:border-[#e7161c] group-hover:text-[#e7161c] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c]"
        >
          {ctaLabel}
        </Link>
      </div>
    </article>
  );
}
