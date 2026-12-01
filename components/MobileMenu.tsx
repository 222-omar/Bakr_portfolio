"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

export interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: NavItem[];
  pathname: string;
}

function isRouteActive(pathname: string, href: string) {
  if (href === "/dop") {
    return pathname === "/dop" || pathname.startsWith("/dop/");
  }
  return pathname === href;
}

/**
 * Collapsible mobile navigation menu matching the reference site's
 * centered dark dropdown below the hamburger toggle.
 */
export function MobileMenu({ isOpen, onClose, items, pathname }: MobileMenuProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-navigation"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="lg:hidden overflow-hidden bg-black/95 backdrop-blur-sm border-b border-white/10"
        >
          <ul className="flex flex-col items-center py-5 gap-3">
            {items.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={`inline-block uppercase font-[family-name:var(--font-nixie)] text-[16px] leading-[22px] px-3 py-1 transition-colors duration-200 border-b-2 ${
                      active
                        ? "text-[#e7161c] border-[#e7161c] font-bold"
                        : "text-white border-transparent hover:text-[#e7161c] hover:border-[#e7161c]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
