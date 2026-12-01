import type { Metadata } from "next";
import { CategoryListingPage } from "@/components/CategoryListingPage";
import { categories, site } from "@/data/content";

export const metadata: Metadata = {
  title: "Commercial",
  description: `Commercial videography by ${site.name}.`,
};

export default function CommercialPage() {
  return (
    <CategoryListingPage
      title="Commercial"
      categorySlug="commercial"
      projects={categories.commercial}
    />
  );
}
