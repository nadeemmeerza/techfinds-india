import Link from "next/link";
import AffiliateLink from "@/components/affiliate/AffiliateLink";

import styles from "./ProductListCard.module.scss";

type ProductListCardProps = {
  name: string;
  slug: string;
  brand: string;
  category: string;
  amazonUrl: string;
  description: string;
  cardImage?: {
    url?: string;
    altText?: string;
  };
  featured?: boolean;
};

export default function ProductListCard({
  name,
  slug,
  amazonUrl,
  description,
  cardImage,
  featured = false,
}: ProductListCardProps) {
  const imageUrl = cardImage?.url?.trim();

  return (
    <article className={styles.card}>
      <div className={styles.imageWrapper}>
        <Link
          href={`/products/${slug}`}
          className={styles.imageLink}
          aria-label={`View ${name}`}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={cardImage?.altText || name}
            />
          ) : (
            <div className={styles.placeholder}>
              Product image
            </div>
          )}
        </Link>

        <AffiliateLink
          href={amazonUrl}
          productSlug={slug}
          className={styles.amazonButton}
        >
          👉 Buy on Amazon
        </AffiliateLink>
      </div>

      <div className={styles.content}>
        {featured && (
          <span className={styles.badge}>Featured</span>
        )}

        <h2>
          <Link href={`/products/${slug}`}>{name}</Link>
        </h2>

        <p className={styles.description}>{description}</p>

        <Link href={`/products/${slug}`} className={styles.link}>
          View Details →
        </Link>
      </div>
    </article>
  );
}