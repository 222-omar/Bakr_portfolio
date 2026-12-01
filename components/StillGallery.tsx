"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

interface StillGalleryProps {
  images: string[];
  projectTitle: string;
}

/**
 * Responsive still gallery under the project video player.
 * Handles any number of images (e.g. 4 stills in a balanced 4-column desktop / 2x2 tablet grid)
 * and automatically renders nothing when `images` is empty.
 */
export function StillGallery({ images, projectTitle }: StillGalleryProps) {
  const validImages = images.filter(Boolean);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % validImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + validImages.length) % validImages.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, validImages.length]);

  if (validImages.length === 0) return null;

  const gridColsClass =
    validImages.length === 1
      ? "grid-cols-1 max-w-[720px]"
      : validImages.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : validImages.length === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : validImages.length === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <section
        aria-label="Project stills"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-2 pb-6"
      >
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 mx-auto`}>
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View ${projectTitle} still ${idx + 1}`}
              className="group relative aspect-[16/9] w-full overflow-hidden bg-black border border-white/10 cursor-pointer transition-colors duration-300 hover:border-[#e7161c]/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c]"
            >
              <Image
                src={src}
                alt={`${projectTitle} still ${idx + 1}`}
                fill
                unoptimized
                loading="lazy"
                className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-[#e7161c]/0 group-hover:bg-[#e7161c]/12 transition-colors duration-300 pointer-events-none" />
            </button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} lightbox`}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-5 right-6 text-white hover:text-[#e7161c] text-3xl leading-none cursor-pointer focus:outline-none"
            >
              &times;
            </button>

            {validImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(
                    (selectedIndex - 1 + validImages.length) % validImages.length
                  );
                }}
                aria-label="Previous still"
                className="absolute left-3 sm:left-6 text-white hover:text-[#e7161c] p-2 text-3xl cursor-pointer focus:outline-none"
              >
                &#8249;
              </button>
            )}

            <motion.div
              key={selectedIndex}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl aspect-[16/9]"
            >
              <Image
                src={validImages[selectedIndex]}
                alt={`${projectTitle} still ${selectedIndex + 1}`}
                fill
                unoptimized
                className="object-contain"
              />
            </motion.div>

            {validImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((selectedIndex + 1) % validImages.length);
                }}
                aria-label="Next still"
                className="absolute right-3 sm:right-6 text-white hover:text-[#e7161c] p-2 text-3xl cursor-pointer focus:outline-none"
              >
                &#8250;
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
