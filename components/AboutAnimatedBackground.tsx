"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Atmospheric cinema-inspired animated background for the About page and Home About section.
 * Uses subtle drifting studio spotlights, a faint crimson accent glow, and a slow anamorphic
 * light sweep while keeping typography and portrait high-contrast.
 */
export function AboutAnimatedBackground({
  backgroundImageUrl = "",
}: {
  backgroundImageUrl?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050508]"
    >
      {/* Optional custom background image if configured */}
      {backgroundImageUrl ? (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url('${backgroundImageUrl}')` }}
        />
      ) : null}

      {/* Deep studio base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 75% 35%, rgba(28, 30, 42, 0.85) 0%, rgba(11, 12, 18, 0.92) 55%, #040406 100%)",
        }}
      />

      {/* Drifting cool slate studio key-light orb */}
      <motion.div
        className="absolute -top-[18%] -right-[12%] h-[68vh] w-[68vw] max-w-[900px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(64, 78, 122, 0.34) 0%, rgba(28, 34, 54, 0.12) 55%, transparent 75%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, -70, 30, 0],
                y: [0, 55, -25, 0],
                scale: [1, 1.14, 0.96, 1],
                opacity: [0.65, 0.9, 0.7, 0.65],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Drifting subtle crimson rim-light accent */}
      <motion.div
        className="absolute -bottom-[22%] -left-[14%] h-[62vh] w-[62vw] max-w-[820px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(231, 22, 28, 0.22) 0%, rgba(140, 14, 20, 0.09) 52%, transparent 75%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, 85, -20, 0],
                y: [0, -50, 20, 0],
                scale: [1, 1.18, 0.95, 1],
                opacity: [0.55, 0.85, 0.6, 0.55],
              }
        }
        transition={{
          duration: 21,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Secondary soft warm-amber fill drifting behind the portrait column */}
      <motion.div
        className="hidden md:block absolute top-[28%] right-[14%] h-[42vh] w-[42vw] max-w-[540px] rounded-full blur-[100px]"
        style={{
          background:
            "radial-gradient(circle, rgba(168, 120, 84, 0.14) 0%, rgba(92, 66, 48, 0.05) 55%, transparent 75%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, -45, 35, 0],
                y: [0, -35, 30, 0],
                scale: [0.95, 1.12, 1, 0.95],
              }
        }
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Slow anamorphic light sweep across the dark frame */}
      <motion.div
        className="absolute inset-y-0 -left-1/3 w-2/3 -skew-x-12 opacity-20"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 45%, rgba(231,22,28,0.06) 50%, rgba(255,255,255,0.03) 55%, transparent 100%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ["-15%", "195%"],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          repeatDelay: 4,
          ease: "easeInOut",
        }}
      />

      {/* Fine cinema vignette keeping text contrast crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.65) 100%)",
        }}
      />
    </div>
  );
}
