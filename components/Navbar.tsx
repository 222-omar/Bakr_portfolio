"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { MobileMenu, NavItem } from "./MobileMenu";

export const NAV_ITEMS: NavItem[] = [
  { label: "DOP", href: "/dop" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "/contact" },
  { label: "SHOW REEL", href: "/showreel" },
];

function isRouteActive(pathname: string, href: string) {
  if (href === "/dop") {
    return pathname === "/dop" || pathname.startsWith("/dop/");
  }
  return pathname === href;
}

/**
 * Shared top navigation matching the reference header:
 * centered logo on top, 4 centered links below on desktop,
 * and right-aligned hamburger toggle on mobile/tablet (< 992px).
 */
export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer automatically when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className="fixed lg:absolute top-0 left-0 right-0 z-30 w-full text-center transition-all duration-500"
      style={{
        background:
          "linear-gradient(to bottom, rgba(0, 0, 0, 1) 40%, rgba(0, 0, 0, 0) 95%)",
      }}
    >
      {/* Top logo row */}
      <div className="relative flex items-center justify-center pt-5 sm:pt-7 lg:pt-[2.2%] px-4">
        <Logo onClick={() => setMobileOpen(false)} />

        {/* Mobile hamburger button (< 992px) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="lg:hidden absolute right-5 sm:right-8 top-1/2 -translate-y-1/2 p-1.5 text-white hover:text-[#e7161c] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] rounded cursor-pointer"
        >
          {mobileOpen ? (
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 stroke-current"
              fill="none"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 stroke-current"
              fill="none"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Desktop centered nav links */}
      <nav aria-label="Main navigation" className="hidden lg:flex justify-center">
        <ul className="flex items-center justify-center mt-4 xl:mt-5">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`inline-block uppercase font-[family-name:var(--font-nixie)] text-[15px] xl:text-[18px] leading-[20px] px-[12px] xl:px-[16px] pb-[4px] border-b-2 transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e7161c] ${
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
      </nav>

      {/* Mobile collapsible menu */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        items={NAV_ITEMS}
        pathname={pathname}
      />
    </header>
  );
}
