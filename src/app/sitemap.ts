
import type { MetadataRoute } from "next";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";

import { guides } from "@/data/guides";


const BASE_URL = "https://techfindsindia.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectDB();

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, priority: 1, changeFrequency: "weekly" },
    { url: `${BASE_URL}/products`, priority: 0.9, changeFrequency: "weekly" },
    { url: `${BASE_URL}/guides`, priority: 0.9, changeFrequency: "weekly" },
    { url: `${BASE_URL}/reviews`, priority: 0.9, changeFrequency: "weekly" },
    { url: `${BASE_URL}/about`, priority: 0.5, changeFrequency: "monthly" },
    { url: `${BASE_URL}/contact`, priority: 0.5, changeFrequency: "monthly" },
    { url: `${BASE_URL}/privacy-policy`, priority: 0.3, changeFrequency: "yearly" },
    { url: `${BASE_URL}/affiliate-disclosure`, priority: 0.3, changeFrequency: "yearly" },
    { url: `${BASE_URL}/disclaimer`, priority: 0.3, changeFrequency: "yearly" },
  ];

  const guidePages: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));



  const products = await Product.find({
    status: "published",
    publishedAt: { $ne: null },
  })
    .select("slug updatedAt")
    .lean();

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${BASE_URL}/products/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    ...staticPages,
    ...guidePages,
    ...productPages,
  ];
}
