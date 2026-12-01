import type { Metadata } from "next";
import { Nixie_One, Syncopate } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { PageTransition } from "@/components/PageTransition";
import { site } from "@/data/content";

/**
 * Closest Google Fonts to the reference site:
 * - `Nixie_One` is an exact match for `NixieOne-Regular` used across headings, nav, body, and footer.
 * - `Syncopate` is a wide geometric sans-serif matching the reference's uppercase wordmark style.
 */
const nixieOne = Nixie_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-nixie",
  display: "swap",
});

const syncopate = Syncopate({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-logo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: `${site.name} - Home`,
    template: `${site.name} - %s`,
  },
  description: site.seoDescription,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: `${site.name} Official Portfolio`,
    title: `${site.name} - ${site.role}`,
    description: site.seoDescription,
    url: site.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} - ${site.role}`,
    description: site.seoDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nixieOne.variable} ${syncopate.variable}`}>
      <body className="bg-black text-white min-h-screen antialiased selection:bg-[#e7161c] selection:text-white">
        <Navbar />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
