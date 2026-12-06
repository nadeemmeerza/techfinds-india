
import type { Metadata } from "next";

import connectDB from "@/lib/mongodb";
import Guide from "@/models/Guide";
import GuidesListing from "@/components/guides/GuidesListing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buying Guides & Tech Advice | TechFinds India",
  description:
    "Explore practical technology buying guides, product advice and comparisons from TechFinds India.",
  alternates: {
    canonical: "/guides",
  },
};

export default async function GuidesPage() {
  await connectDB();

  const guides = await Guide.find({
    status: "published",
    publishedAt: { $ne: null },
  })
    .select(
      "title slug description category cardImage readTime featured icon",
    )
    .sort({ publishedAt: -1 })
    .lean();

  const serializedGuides = guides.map((guide) => ({
    title: guide.title,
    slug: guide.slug,
    description: guide.description,
    category: guide.category,
    cardImage: guide.cardImage,
    readTime: guide.readTime || "",
    featured: guide.featured,
    icon: guide.icon || "📖",
  }));

  return <GuidesListing guides={serializedGuides} />;
}
