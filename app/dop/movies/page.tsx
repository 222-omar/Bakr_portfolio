import type { Metadata } from "next";
import { CategoryListingPage } from "@/components/CategoryListingPage";
import { categories, site } from "@/data/content";

export const metadata: Metadata = {
  title: "Movies",
  description: `Narrative films and videography by ${site.name}.`,
};

export default function MoviesPage() {
  return (
    <CategoryListingPage
      title="Movies"
      categorySlug="movies"
      projects={categories.movies}
    />
  );
}
