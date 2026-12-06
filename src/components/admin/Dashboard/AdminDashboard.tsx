import Link from "next/link";

import connectDB from "@/lib/mongodb";
import Analytics from "@/models/Analytics";

import styles from "./AdminDashboard.module.scss";

type RankingItem = {
  _id: string;
  count: number;
};

type DailyEvent = {
  _id: {
    date: string;
    eventType: "page_view" | "amazon_click";
  };
  count: number;
};

const sections = [
  {
    title: "Products",
    description: "Manage product information and Amazon affiliate links.",
    status: "Manage products",
    href: "/admin/products",
    available: true,
  },
  {
    title: "Buying Guides",
    description: "Create and manage helpful buying guides.",
    status: "Manage buying guides",
    href: "/admin/guides",
    available: true,
  },
  {
    title: "View Website",
    description: "Go to homepage public site.",
    status: "Homepage redirection",
    available: true,
    href: "/",
  },
];

export default async function AdminDashboard() {
  await connectDB();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

  const [totalViews, totalClicks, topPages, topProducts, dailyEvents] =
    await Promise.all([
      Analytics.countDocuments({ eventType: "page_view" }),

      Analytics.countDocuments({ eventType: "amazon_click" }),

      Analytics.aggregate<RankingItem>([
        { $match: { eventType: "page_view" } },
        { $group: { _id: "$path", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),

      Analytics.aggregate<RankingItem>([
        {
          $match: {
            eventType: "amazon_click",
            productSlug: { $ne: "" },
          },
        },
        {
          $group: {
            _id: "$productSlug",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),

      Analytics.aggregate<DailyEvent>([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
            eventType: { $in: ["page_view", "amazon_click"] },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "UTC",
                },
              },
              eventType: "$eventType",
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.date": 1 } },
      ]),
    ]);

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sevenDaysAgo);
    date.setUTCDate(date.getUTCDate() + index);

    const dateKey = date.toISOString().slice(0, 10);

    const pageViews =
      dailyEvents.find(
        (item) =>
          item._id.date === dateKey && item._id.eventType === "page_view",
      )?.count ?? 0;

    const amazonClicks =
      dailyEvents.find(
        (item) =>
          item._id.date === dateKey && item._id.eventType === "amazon_click",
      )?.count ?? 0;

    return {
      date: dateKey,
      label: new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        timeZone: "UTC",
      }).format(date),
      pageViews,
      amazonClicks,
    };
  });

  return (
    <div className={styles.dashboard}>
      <section className={styles.welcome}>
        <div>
          <p className={styles.eyebrow}>ADMINISTRATION</p>
          <h1>Dashboard</h1>
          <p>Manage your TechFinds India content from one place.</p>
        </div>

        <span className={styles.adminBadge}>Administrator</span>
      </section>

      <section className={styles.analyticsSection}>
        <div className={styles.sectionHeading}>
          <h2>Website analytics</h2>
          <p>Overall activity recorded by your website</p>
        </div>

        <div className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span className={styles.statLabel}>Total page views</span>
            <strong className={styles.statValue}>
              {totalViews.toLocaleString("en-IN")}
            </strong>
          </article>

          <article className={styles.statCard}>
            <span className={styles.statLabel}>Amazon clicks</span>
            <strong className={styles.statValue}>
              {totalClicks.toLocaleString("en-IN")}
            </strong>
          </article>
        </div>
        <div className={styles.analyticsPanel}>
          <h3>Last 7 days activity</h3>

          <div className={styles.rankingList}>
            {lastSevenDays.map((day) => (
              <div className={styles.rankingItem} key={day.date}>
                <span>{day.label}</span>
                <span>
                  {day.pageViews.toLocaleString("en-IN")} views ·{" "}
                  {day.amazonClicks.toLocaleString("en-IN")} clicks
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.analyticsGrid}>
          <article className={styles.analyticsPanel}>
            <h3>Top viewed pages</h3>

            {topPages.length > 0 ? (
              <div className={styles.rankingList}>
                {topPages.map((item) => (
                  <div className={styles.rankingItem} key={item._id}>
                    <span>{item._id}</span>
                    <span>{item.count.toLocaleString("en-IN")} views</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyState}>No page views recorded yet.</p>
            )}
          </article>

          <article className={styles.analyticsPanel}>
            <h3>Top clicked products</h3>

            {topProducts.length > 0 ? (
              <div className={styles.rankingList}>
                {topProducts.map((item) => (
                  <div className={styles.rankingItem} key={item._id}>
                    <span>{item._id}</span>
                    <span>{item.count.toLocaleString("en-IN")} clicks</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyState}>
                No product clicks recorded yet.
              </p>
            )}
          </article>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <h2>Content management</h2>
          <p>Your publishing workspace</p>
        </div>

        <div className={styles.grid}>
          {sections.map((section) => {
            const cardContent = (
              <>
                <div className={styles.cardTop}>
                  <h3>{section.title}</h3>
                  <span
                    className={
                      section.available ? styles.availableStatus : styles.status
                    }
                  >
                    {section.status}
                  </span>
                </div>

                <p>{section.description}</p>

                {section.available && (
                  <span className={styles.cardAction}>
                    Open section <span aria-hidden="true">→</span>
                  </span>
                )}
              </>
            );

            return section.available ? (
              <Link
                href={section.href}
                className={`${styles.card} ${styles.activeCard}`}
                key={section.title}
              >
                {cardContent}
              </Link>
            ) : (
              <article className={styles.card} key={section.title}>
                {cardContent}
              </article>
            );
          })}
        </div>
      </section>

      <footer className={styles.footer}>TechFinds India CMS</footer>
    </div>
  );
}
