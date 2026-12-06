
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

import ProductCard from "@/components/products/ProductCard";
import ProductComparison from "@/components/products/ProductComparison";
import styles from "./GuideContentRenderer.module.scss";

import { isValidElement, type ReactNode } from "react";

function isAmazonUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      ["amazon.in", "www.amazon.in", "amzn.in", "amzn.to"].includes(
        url.hostname,
      )
    );
  } catch {
    return false;
  }
}

function getAmazonTrackingUrl(url: string) {
  return `/api/analytics/amazon-click?url=${encodeURIComponent(url)}`;
}

function parseJson(value: string) {
  try {
    return JSON.parse(value.trim());
  } catch {
    return null;
  }
}

function renderProductBlock(language: string, content: string) {
  const data = parseJson(content);

  if (!data || typeof data !== "object") {
    return <p>Invalid product block.</p>;
  }

  if (language === "product-card") {
    if (
      typeof data.name !== "string" ||
      typeof data.category !== "string" ||
      typeof data.description !== "string" ||
      !isAmazonUrl(data.amazonUrl)
    ) {
      return <p>Invalid product recommendation.</p>;
    }

    return (
      <ProductCard
        name={data.name}
        category={data.category}
        description={data.description}
        badge={typeof data.badge === "string" ? data.badge : undefined}
        pros={
          Array.isArray(data.pros)
            ? data.pros.filter(
                (item: unknown): item is string => typeof item === "string",
              )
            : []
        }
        cons={
          Array.isArray(data.cons)
            ? data.cons.filter(
                (item: unknown): item is string => typeof item === "string",
              )
            : []
        }
        amazonUrl={data.amazonUrl}
        slug=""
        hasReview={false}
      />
    );
  }

  if (language === "product-comparison") {
    if (
      !Array.isArray(data.products) ||
      !Array.isArray(data.features) ||
      data.products.length < 2 ||
      data.products.length > 5
    ) {
      return <p>Invalid product comparison.</p>;
    }

    const validProducts = data.products.filter(
      (product: any) =>
        typeof product.name === "string" && isAmazonUrl(product.amazonUrl),
    );

    const validFeatures = data.features.filter(
      (feature: any) =>
        typeof feature.label === "string" &&
        Array.isArray(feature.values) &&
        feature.values.length === validProducts.length &&
        feature.values.every((value: unknown) => typeof value === "string"),
    );

    if (validProducts.length !== data.products.length) {
      return <p>Invalid product comparison links.</p>;
    }

    return (
      <ProductComparison
        title={typeof data.title === "string" ? data.title : undefined}
        products={validProducts}
        features={validFeatures}
      />
    );
  }

  return null;
}

export default function GuideContentRenderer({
  content,
}: {
  content: string;
}) {
  return (
    <div className={styles.content}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // Track Amazon links in Markdown content.
          a({ href, children, ...props }) {
            if (isAmazonUrl(href)) {
              return (
                <a
                  href={getAmazonTrackingUrl(href)}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                >
                  {children}
                </a>
              );
            }

            return (
              <a href={href} {...props}>
                {children}
              </a>
            );
          },

          // Render standard Markdown images with responsive styling.
          img({ src, alt }) {
            if (!src) return null;

            return (
              <img
                className="guideMarkdownImage"
                src={src}
                alt={alt || ""}
                loading="lazy"
              />
            );
          },

          // Render custom product blocks.
          pre({ children }) {
            if (
              isValidElement<{
                className?: string;
                children?: ReactNode;
              }>(children)
            ) {
              const className = children.props.className || "";
              const language = /language-([a-z-]+)/.exec(className)?.[1];

              const blockContent = String(children.props.children ?? "");

              if (
                language === "product-card" ||
                language === "product-comparison"
              ) {
                return renderProductBlock(language, blockContent);
              }
            }

            return <pre>{children}</pre>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
