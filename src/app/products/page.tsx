
import { Metadata } from "next";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";

import ProductListCard from "@/components/products/ProductListCard";
import styles from "./ProductsPage.module.scss";

export const metadata: Metadata = {
  title: "Products | TechFinds India",
  description: "Explore our curated product recommendations.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await connectDB();

  const products = await Product.find({
    status: "published",
    publishedAt: { $ne: null },
  })
    .select(
      "name slug brand category shortDescription amazonUrl cardImage featured publishedAt"
    )
    .sort({ publishedAt: -1 })
    .lean();

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>Explore Products</h1>
        <p>Discover our curated product recommendations.</p>
      </header>

      {products.length === 0 ? (
        <p>No products available yet.</p>
      ) : (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductListCard
              key={product._id.toString()}
              name={product.name}
              slug={product.slug}
              brand={product.brand}
              category={product.category}
              amazonUrl={product.amazonUrl}
              description={product.shortDescription}
              cardImage={product.cardImage}
              featured={product.featured}
            />
          ))}
        </div>
      )}
    </main>
  );
}
