"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/data/content";

interface AboutSectionProps {
  /** Slightly tighter top/bottom spacing when embedded inside Home SectionScroller */
  variant?: "page" | "home";
}

/**
 * Balanced two-column About layout matching the reference typography:
 * - Desktop (lg+): 60-65ch editorial text column paired with an aligned 4:5 photo column
 *   whose height matches the text block baseline without gaps or distortion.
 * - Tablet/Mobile (< lg): single column with full-width 4:5 photo(s) placed cleanly
 *   after the first paragraph.
 * - Uses Framer Motion entrance animations and respects `prefers-reduced-motion`.
 */
export function AboutSection({ variant = "page" }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const images = site.aboutImages.filter((img) => Boolean(img.url));
  const [firstParagraph, ...restParagraphs] = site.aboutParagraphs;

  const animTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

  const renderPhotoBlock = (mobileOnly: boolean) => {
    if (images.length === 0) return null;

    if (images.length === 1) {
      const photo = images[0];
      return (
        <div
          className={
            mobileOnly
              ? "lg:hidden w-full max-w-[440px] mx-auto my-6"
              : "hidden lg:block relative w-full h-full min-h-[380px]"
          }
        >
          <div
            className={`relative w-full overflow-hidden border border-white/10 bg-[#0b0c10] ${
              mobileOnly ? "aspect-[4/5]" : "h-full aspect-[4/5] lg:aspect-auto"
            }`}
          >
            <Image
              src={photo.url}
              alt={photo.alt}
              fill
              unoptimized
              className="object-cover object-top"
              priority={variant === "page"}
            />
          </div>
        </div>
      );
    }

    return (
      <div
        className={
          mobileOnly
            ? "lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 my-6"
            : `hidden lg:grid ${
                images.length === 2 ? "grid-cols-1" : "grid-cols-2"
              } gap-4 h-full`
        }
      >
        {images.map((photo, idx) => (
          <div
            key={`${photo.url}-${idx}`}
            className="relative w-full aspect-[4/5] overflow-hidden border border-white/10 bg-[#0b0c10]"
          >
            <Image
              src={photo.url}
              alt={photo.alt}
              fill
              unoptimized
              className="object-cover object-top"
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`max-w-[1040px] mx-auto px-4 sm:px-6 ${
        variant === "home"
          ? "pt-[125px] sm:pt-[150px] lg:pt-[165px] pb-[115px]"
          : "pt-[130px] sm:pt-[165px] lg:pt-[185px] xl:pt-[210px] pb-10"
      }`}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={animTransition}
      >
        <h1 className="font-[family-name:var(--font-nixie)] uppercase text-white text-center text-[18px] sm:text-[20px] leading-[22px] tracking-[0.06em]">
          About
          <span className="block text-[#e7161c] text-[24px] sm:text-[30px] xl:text-[32px] leading-[34px] tracking-[4px] mt-[14px]">
            Bakr
          </span>
        </h1>
      </motion.div>

      <div
        className={`mt-[32px] sm:mt-[40px] ${
          images.length > 0
            ? "grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)] lg:gap-10 xl:gap-14 lg:items-stretch"
            : "max-w-[760px] mx-auto"
        }`}
      >
        {/* Text Column (~60-65 characters per line) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            ...animTransition,
            delay: prefersReducedMotion ? 0 : 0.08,
          }}
          className="font-[family-name:var(--font-nixie)] text-white/95 text-[15px] sm:text-[16px] leading-[26px] sm:leading-[28px] tracking-[0.02em] max-w-[65ch] mx-auto lg:mx-0 flex flex-col justify-between space-y-5 text-left"
        >
          {firstParagraph && <p>{firstParagraph}</p>}

          {/* Mobile/tablet photo placement cleanly after the first paragraph */}
          {renderPhotoBlock(true)}

          {restParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </motion.div>

        {/* Desktop Photo Column matching text block height */}
        {images.length > 0 && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...animTransition,
              delay: prefersReducedMotion ? 0 : 0.16,
            }}
            className="hidden lg:block"
          >
            {renderPhotoBlock(false)}
          </motion.div>
        )}
      </div>
    </div>
  );
}
