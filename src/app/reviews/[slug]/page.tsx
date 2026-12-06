import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import GuideContentRenderer from "@/components/guides/GuideContentRenderer";
import styles from "./page.module.scss";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getProduct(slug: string) {
  await connectDB();

  return Product.findOne({
    slug,
    status: "published",
    publishedAt: { $ne: null },
  })
    .select("name slug brand category coverImage reviewContent seo")
    .lean();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  console.log(product);

  if (!product) return {};

  if (!product.reviewContent?.trim()) {
    return {
      title: `${product.name} | TechFinds India`,
    };
  }

  return {
    title: product.seo?.metaTitle || `${product.name} Review | TechFinds India`,
    description:
      product.seo?.metaDescription ||
      `Read our research-based review of ${product.name}.`,
    alternates: {
      canonical: `/reviews/${product.slug}`,
    },
  };
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) notFound();

  if (!product.reviewContent?.trim()) {
    redirect(`/products/${product.slug}`);
  }

  return (
    <article className={styles.article}>
      <div className={styles.container}>
        <span className={styles.category}>{product.category} Review</span>        
        <div
          className={`${styles.cover} ${!product.coverImage?.url ? styles.noImage : ""}`}
        >
          {product.coverImage?.url && (
            <img
              className={styles.coverImage}
              src={product.coverImage.url}
              alt={product.coverImage.altText || product.title}
            />
          )}

          <div className={styles.glass}>
            <h2>{product.name} Review</h2>
            <p className={styles.description}>
              An in-depth look at the {product.brand} {product.name}.
            </p>
          </div>
        </div>
        <div className={styles.meta}>
          TechFinds India Editorial Team · Research-based Review
        </div>

        <div className={styles.articleBody}>
          <GuideContentRenderer content={product.reviewContent} />
        </div>
      </div>
    </article>
  );
}
