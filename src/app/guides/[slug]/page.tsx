import type { Metadata } from "next";
import { notFound } from "next/navigation";

import connectDB from "@/lib/mongodb";
import Guide from "@/models/Guide";
import styles from "./page.module.scss";

import GuideContentRenderer from "@/components/guides/GuideContentRenderer";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getPublishedGuide(slug: string) {
  await connectDB();

  return (
    Guide.findOne({
      slug,
      status: "published",
      publishedAt: { $ne: null },
    })
      // Article images now come directly from Markdown content.
      .select(
        "title slug description category readTime coverImage content seo publishedAt",
      )
      .lean()
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getPublishedGuide(slug);

  if (!guide) return {};

  return {
    title: guide.seo?.metaTitle || `${guide.title} | TechFinds India`,
    description: guide.seo?.metaDescription || guide.description,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = await getPublishedGuide(slug);

  if (!guide) notFound();

  return (
    <article className={styles.article}>
      <div className={styles.container}>
         <span className={styles.category}>{guide.category} Guide</span>
        <div
          className={`${styles.cover} ${!guide.coverImage?.url ? styles.noImage : ""}`}
        >
          {guide.coverImage?.url && (
            <img
              className={styles.coverImage}
              src={guide.coverImage.url}
              alt={guide.coverImage.altText || guide.title}
            />
          )}

          <div className={styles.glass}>
           

            <h2>{guide.title}</h2>

            <p className={styles.description}>{guide.description}</p>

           
          </div>
        </div>

         <div className={styles.meta}>
              TechFinds India Editorial Team · {guide.readTime}
            </div>

        <div className={styles.articleBody}>
          <GuideContentRenderer content={guide.content} />
        </div>
      </div>
    </article>
  );
}
