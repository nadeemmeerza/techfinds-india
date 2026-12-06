//src/app/products/[slug]/page.tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductCard from "@/components/products/ProductCard";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getProduct(slug: string) {
  await connectDB();

  return Product.findOne({
    slug,
    status: "published",
    publishedAt: { $ne: null },
  }).lean();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  console.log(product)

  if (!product) {
    return { title: "Product Not Found | TechFinds India" };
  }

  return {
    title: product.seo?.metaTitle || product.name,
    description: product.seo?.metaDescription || product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) notFound();

  return (
    <main>
      <ProductCard
        name={product.name}
        category={product.category}
        description={product.description || product.shortDescription}
        imageSrc={product.cardImage?.url}
        imageAlt={product.cardImage?.altText}
        pros={product.pros}
        cons={product.cons}
        amazonUrl={product.amazonUrl}
        badge={product.brand}
        slug={product.slug}
        hasReview={Boolean(product.reviewContent?.trim())}
      />
    </main>
  );
}
