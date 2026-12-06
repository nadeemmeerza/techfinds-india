
import { notFound } from "next/navigation";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductListCard from "@/components/products/ProductListCard";

import styles from "./category.module.scss";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

function formatCategory(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;
  console.log(slug);
  const category = formatCategory(slug);
  console.log(category)
  await connectDB();

  const products = await Product.find({
    category: { $regex: `^${category}$`, $options: "i" },
    status: "published",
    publishedAt: { $ne: null },
  })
    .sort({ featured: -1, publishedAt: -1 })
    .lean();

    console.log(products)

  if (products.length === 0) {
    notFound();
  }

  console.log(products)

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>EXPLORE PRODUCTS</span>
          <h1>{category}</h1>
          <p>
            Discover carefully selected {category.toLowerCase()} to help
            you find the right gear for your needs.
          </p>
          <span className={styles.count}>
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </header>

        <section className={styles.productGrid}>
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
        </section>
      </div>
    </main>
  );
}
