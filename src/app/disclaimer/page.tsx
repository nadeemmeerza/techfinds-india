
import type { Metadata } from "next";

import styles from "../affiliate-disclosure/page.module.scss";

export const metadata: Metadata = {
  title: "Disclaimer | TechFinds India",
  description:
    "Important information about product recommendations, accuracy, and third-party links on TechFinds India.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <span className={styles.eyebrow}>IMPORTANT INFORMATION</span>

        <h1>Disclaimer</h1>

        <p className={styles.updated}>Last updated: November 2026</p>

        <section>
          <h2>General Information</h2>
          <p>
            The information on TechFinds India is provided for general
            informational and educational purposes. It should not be
            considered professional, technical, or purchasing advice.
          </p>
        </section>

        <section>
          <h2>Product Information</h2>
          <p>
            We aim to provide accurate product information, specifications,
            and recommendations. However, product features, prices,
            availability, and specifications may change without notice.
            Always verify details with the seller before purchasing.
          </p>
        </section>

        <section>
          <h2>Third-Party Websites</h2>
          <p>
            Our website may link to third-party websites, including Amazon.
            We do not control or guarantee the accuracy, availability,
            policies, or content of those websites.
          </p>
        </section>

        <section>
          <h2>Affiliate Disclaimer</h2>
          <p>
            Some links on this website are affiliate links. We may earn
            commissions from qualifying purchases at no additional cost
            to you. See our Affiliate Disclosure page for details.
          </p>
        </section>

        <section>
          <h2>Limitation of Liability</h2>
          <p>
            TechFinds India is not responsible for losses or damages
            arising from the use of information on this website or
            purchases made through third-party websites.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            If you have questions about this disclaimer, please contact
            us through our Contact page.
          </p>
        </section>
      </div>
    </main>
  );
}
