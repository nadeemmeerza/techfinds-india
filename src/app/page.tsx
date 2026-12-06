import Link from "next/link";
import styles from "./page.module.scss";
import Image from "next/image";
import connectDB from "@/lib/mongodb";
import HomepageShowcase from "@/models/HomepageShowcase";
import Guide from "@/models/Guide";
import GuideContentRenderer from "@/components/guides/GuideContentRenderer";
import ExpandableGuideContent from "@/components/guides/ExpandableGuideContent";
import { truncateMarkdown } from "@/lib/truncate-markdown";
import guideStyles from "@/app/guides/[slug]/page.module.scss";
import Product from "@/models/Product";
import ProductListCard from "@/components/products/ProductListCard";


type LatestGuide = {
  title: string;
  slug: string;
  description: string;
  category: string;
  readTime: string;
  content: string;
};

const categories = [
  {
    icon: "⌨️",
    title: "Keyboards",
    description: "Find a comfortable keyboard for coding and everyday work.",
    href: "/category/keyboards",
  },
  {
    icon: "🖱️",
    title: "Computer Mice",
    description: "Explore wireless, ergonomic and productivity mice.",
    href: "/category/mouse",
  },
  {
    icon: "💻",
    title: "Laptop Accessories",
    description: "Stands, hubs and accessories for a better workspace.",
    href: "/category/laptop-accessories",
  },
  {
    icon: "🎧",
    title: "Audio Gear",
    description: "Headphones, microphones and audio essentials.",
    href: "/category/headphone",
  },
];


export default async function HomePage() {
  let showcaseItems: {
    category: string;
    image: string;
  }[] = [];

  let latestGuide: LatestGuide | null = null;
  let latestGuides: any[] = [];
  let latestProducts: any[] = [];

  try {
    await connectDB();

    showcaseItems = await HomepageShowcase.find()
      .select("category image -_id")
      .sort({ category: 1 })
      .lean();

    latestGuide = await Guide.findOne({
      status: "published",
      publishedAt: { $ne: null },
    })
      .select("title slug description category readTime content")
      .sort({ publishedAt: -1 })
      .lean<LatestGuide>();

    latestGuides = await Guide.find({
      status: "published",
      publishedAt: { $ne: null },
    })
      .select("title slug description category cardImage publishedAt")
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();

    latestProducts = await Product.find({
      status: "published",
      publishedAt: { $ne: null },
    })
      .select(
        "name slug brand category shortDescription cardImage featured publishedAt createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();
  } catch (error) {
    console.error("Homepage showcase fetch error:", error);
  }
  return (
    <>
      <section className={styles.hero}>
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroText}>
            <span className="eyebrow">Technology made practical</span>

            <h1>
              Find the right tech for your{" "}
              <span className={styles.highlight}>everyday work.</span>
            </h1>

            <p>
              Discover practical buying guides, product comparisons and
              technology recommendations for developers, students and
              professionals in India.
            </p>

            <div className={styles.heroActions}>
              <Link href="/guides" className={styles.primaryButton}>
                Explore Buying Guides
              </Link>

              <Link href="#latest-products" className={styles.secondaryButton}>
                Newly Launched Products
              </Link>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualContent}>
              <p>Build a better workspace</p>
              <h2>Small upgrades. Better productivity.</h2>
              <div className={styles.gadgetGrid}>
                {showcaseItems.map((item) => {
                  const categorySlug = item.category
                    .toLowerCase()
                    .trim()
                    .replace(/\s+/g, "-");

                  return (
                    <Link
                      href={`/category/${categorySlug}`}
                      className={styles.gadget}
                      key={item.category}
                      aria-label={`Explore ${item.category}`}
                    >
                      <Image
                        src={item.image}
                        alt={item.category}
                        width={110}
                        height={80}
                        unoptimized
                        className={styles.gadgetImage}
                      />
                      <span>{item.category}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {latestGuide &&
            (() => {
              const preview = truncateMarkdown(latestGuide.content, 200);

              return (
                <section>
                  <div className="container">
                    <div className="section-heading">
                      <div className={styles.latestGuideHeading}>
                        <span className={styles.latestGuideLabel}>
                          EDITOR'S PICK · LATEST GUIDE
                        </span>

                        <h2>Latest Buying Guide</h2>

                        {/* <h3>{latestGuide.title}</h3> */}

                        <p>{latestGuide.description}</p>

                        <span>{latestGuide.category} Guide</span>
                        {latestGuide.readTime && (
                          <span> · {latestGuide.readTime}</span>
                        )}
                      </div>
                    </div>

                    <div className={guideStyles.articleBody}>
                      <ExpandableGuideContent
                        truncated={preview.truncated}
                        preview={
                          <GuideContentRenderer content={preview.content} />
                        }
                        full={
                          <GuideContentRenderer content={latestGuide.content} />
                        }
                      />
                    </div>
                  </div>
                </section>
              );
            })()}
        </div>
      </section>

      
      {/* Explore our latest guides */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Learn before you buy</span>
              <h2>Explore our other guides</h2>
              <p>Practical advice to help you make informed decisions.</p>
            </div>

            <Link href="/guides" className="text-link">
              View all guides →
            </Link>
          </div>

          <div className={styles.featuredGrid}>
            {latestGuides.map((article) => (
              <article className={styles.articleCard} key={article.slug}>
                <Link href={`/guides/${article.slug}`}>
                  {article.cardImage?.url ? (
                    <Image
                      src={article.cardImage.url}
                      alt={article.cardImage.altText || article.title}
                      width={500}
                      height={250}
                      unoptimized
                    />
                  ) : (
                    <div className={styles.placeholder}>Guide image</div>
                  )}
                </Link>

                <div className={styles.articleContent}>
                  <span>{article.category} Guide</span>

                  <h3>
                    <Link href={`/guides/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>

                  <p>{article.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="latest-products" className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">JUST ADDED</span>
              <h2>Latest Products</h2>
              <p>Discover our newest product recommendations.</p>
            </div>

            <Link href="/products" className="text-link">
              View All Products →
            </Link>
          </div>

          {latestProducts.length === 0 ? (
            <p>No products available yet.</p>
          ) : (
            <div className={styles.featuredGrid}>
              {latestProducts.map((product) => (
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
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Browse by interest</span>
              <h2>Explore tech categories</h2>
              <p>Start with the products that matter to your setup.</p>
            </div>
          </div>

          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <Link
                href={category.href}
                key={category.title}
                className={styles.categoryCard}
              >
                <span aria-hidden="true">{category.icon}</span>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.trustSection}>
        <div className={`container ${styles.trustGrid}`}>
          <div>
            <span className={styles.trustIcon}>🔍</span>
            <h3>Research-led recommendations</h3>
            <p>We aim to explain what matters before recommending a product.</p>
          </div>

          <div>
            <span className={styles.trustIcon}>💡</span>
            <h3>Practical buying advice</h3>
            <p>Focus on useful features, real needs and sensible budgets.</p>
          </div>

          <div>
            <span className={styles.trustIcon}>🤝</span>
            <h3>Transparent recommendations</h3>
            <p>We disclose affiliate relationships clearly to our readers.</p>
          </div>
        </div>
      </section>
    </>
  );
}
