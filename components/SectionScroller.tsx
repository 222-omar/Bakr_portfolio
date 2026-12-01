"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface SectionItem {
  id: string;
  anchor: string;
  content: ReactNode;
}

interface SectionScrollerProps {
  sections: SectionItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  footer?: ReactNode;
}

/**
 * Reproduces the reference site's desktop `pagePiling.js` section-by-section
 * vertical piling transition (1000ms, cubic-bezier(0.55, 0.085, 0.0, 0.99))
 * using Framer Motion on viewports > 767px, and stacks naturally on mobile (<= 767px).
 *
 * Does not trap the user: on the final section, internal scrolling and footer access
 * work naturally, and wheel/touch/keyboard navigation moves cleanly between sections.
 */
export function SectionScroller({
  sections,
  activeIndex,
  onChangeIndex,
  footer,
}: SectionScrollerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(true);
  const lastTransitionRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const checkWidth = () => setIsDesktop(window.innerWidth > 767);
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  const moveTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, next));
      if (clamped === activeIndex) return;
      const now = Date.now();
      if (now - lastTransitionRef.current < 850) return;
      lastTransitionRef.current = now;
      onChangeIndex(clamped);
    },
    [activeIndex, onChangeIndex, sections.length]
  );

  // Sync hash on desktop navigation & support initial hash
  useEffect(() => {
    if (!isDesktop) return;
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      const idx = sections.findIndex((s) => s.anchor === hash);
      if (idx !== -1 && idx !== activeIndex) {
        onChangeIndex(idx);
      }
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDesktop]);

  useEffect(() => {
    if (!isDesktop) return;
    const anchor = sections[activeIndex]?.anchor;
    if (anchor && window.location.hash !== `#${anchor}`) {
      window.history.replaceState(null, "", `#${anchor}`);
    }
  }, [activeIndex, isDesktop, sections]);

  // Wheel handler on desktop
  useEffect(() => {
    if (!isDesktop) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 18) return;

      const currentEl = sectionRefs.current[activeIndex];
      const isScrollable =
        currentEl && currentEl.scrollHeight > currentEl.clientHeight + 2;

      if (isScrollable && currentEl) {
        const atTop = currentEl.scrollTop <= 2;
        const atBottom =
          currentEl.scrollTop + currentEl.clientHeight >=
          currentEl.scrollHeight - 2;

        if (e.deltaY > 0 && !atBottom) {
          // Let user scroll naturally inside overflowing section (e.g. to reach footer)
          return;
        }
        if (e.deltaY < 0 && !atTop) {
          return;
        }
      }

      // On the last section when already at the bottom, don't trap normal wheel if scrolling down
      if (e.deltaY > 0 && activeIndex === sections.length - 1) {
        return;
      }

      e.preventDefault();
      if (e.deltaY > 0) {
        moveTo(activeIndex + 1);
      } else {
        moveTo(activeIndex - 1);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [activeIndex, isDesktop, moveTo, sections.length]);

  // Keyboard navigation on desktop
  useEffect(() => {
    if (!isDesktop) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          if (activeIndex < sections.length - 1) {
            e.preventDefault();
            moveTo(activeIndex + 1);
          }
          break;
        case "ArrowUp":
        case "PageUp":
          if (activeIndex > 0) {
            e.preventDefault();
            moveTo(activeIndex - 1);
          }
          break;
        case "Home":
          e.preventDefault();
          moveTo(0);
          break;
        case "End":
          e.preventDefault();
          moveTo(sections.length - 1);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, isDesktop, moveTo, sections.length]);

  // Touch swipe navigation on desktop touchscreens (> 767px)
  useEffect(() => {
    if (!isDesktop) return;

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const diff = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      if (Math.abs(diff) < 45) return;
      if (diff > 0) {
        moveTo(activeIndex + 1);
      } else {
        moveTo(activeIndex - 1);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeIndex, isDesktop, moveTo]);

  // Mobile layout (<= 767px): natural vertical document flow
  if (!isDesktop) {
    return (
      <div className="bg-[#0f1015]">
        {sections.map((section) => (
          <section key={section.id} id={section.anchor}>
            {section.content}
          </section>
        ))}
        {footer}
      </div>
    );
  }

  // Desktop (> 767px): PagePiling stacked sections with Framer Motion
  const transition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 1.0, ease: [0.55, 0.085, 0.0, 0.99] as const };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0f1015]">
      {sections.map((section, idx) => {
        const isPast = idx < activeIndex;
        // Stack order matches pagePiling: section 0 highest z-index, sliding up (-100%) to reveal section 1, etc.
        const zIndex = sections.length - idx;

        return (
          <motion.section
            key={section.id}
            id={section.anchor}
            ref={(el) => {
              sectionRefs.current[idx] = el as HTMLDivElement | null;
            }}
            initial={false}
            animate={{
              y: isPast ? "-100%" : "0%",
            }}
            transition={transition}
            style={{ zIndex }}
            aria-hidden={idx !== activeIndex}
            className="absolute inset-0 w-full h-full overflow-y-auto custom-scroll bg-[#0f1015]"
          >
            {section.content}
          </motion.section>
        );
      })}
      {footer}
    </div>
  );
}
