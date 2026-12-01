import type { Metadata } from "next";
import { CategoryListingPage } from "@/components/CategoryListingPage";
import { categories, site } from "@/data/content";

export const metadata: Metadata = {
  title: "Video Editing",
  description: `Video editing works by ${site.name}.`,
};

export default function VideoEditingPage() {
  return (
    <CategoryListingPage
      title="Video Editing"
      categorySlug="video-editing"
      projects={categories.videoEditing}
    />
  );
}
