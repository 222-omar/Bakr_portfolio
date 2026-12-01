import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { site } from "@/data/content";

export const metadata: Metadata = {
  title: {
    absolute: `${site.name} - Home`,
  },
  description: site.seoDescription,
};

export default function HomePage() {
  return <HomeClient />;
}
