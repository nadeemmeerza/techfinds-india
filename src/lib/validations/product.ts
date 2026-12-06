import { z } from "zod";

// Only accept affiliate URLs belonging to Amazon India or its
// official short-link domain.
const amazonAffiliateUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid Amazon affiliate URL.")
  .refine((value) => {
    try {
      const url = new URL(value);
      const hostname = url.hostname.toLowerCase();

      if (url.protocol !== "https:") return false;

      if (url.username || url.password) return false;

      const isAmazonIndia =
        hostname === "amazon.in" || hostname.endsWith(".amazon.in");

      const isAmazonShortLink = hostname === "amzn.to";

      if (!isAmazonIndia && !isAmazonShortLink) return false;

      if (isAmazonIndia) {
        return Boolean(url.searchParams.get("tag")?.trim());
      }

      return true;
    } catch {
      return false;
    }
  }, "Use an HTTPS Amazon.in affiliate URL with a tracking tag, or an official amzn.to short link.");

// Shared structure for product cover and card images.
const imageUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid image URL.")
  .refine((value) => value.startsWith("https://"), {
    message: "Image URLs must use HTTPS.",
  });

const unsplashAttributionUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid Unsplash URL.")
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" &&
        ["unsplash.com", "www.unsplash.com"].includes(
          url.hostname.toLowerCase(),
        )
      );
    } catch {
      return false;
    }
  }, "Attribution links must belong to Unsplash.");

const contentImageSchema = z.object({
  url: z.union([z.literal(""), imageUrlSchema]).default(""),
  altText: z.string().trim().max(200).default(""),
  photographer: z.string().trim().max(100).default(""),
  photographerUrl: z
    .union([z.literal(""), unsplashAttributionUrlSchema])
    .default(""),
  photoUrl: z.union([z.literal(""), unsplashAttributionUrlSchema]).default(""),
});

const emptyImage = {
  url: "",
  altText: "",
  photographer: "",
  photographerUrl: "",
  photoUrl: "",
};

// Product technical specifications.
const specificationSchema = z.object({
  name: z.string().trim().min(1).max(100),
  value: z.string().trim().min(1).max(500),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    slug: z
      .string()
      .trim()
      .min(2)
      .max(180)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and hyphens only.",
      ),

    brand: z.string().trim().min(1).max(100),

    category: z.string().trim().min(1).max(100),

    shortDescription: z.string().trim().min(10).max(300),

    description: z.string().trim().max(10000).default(""),

    coverImage: contentImageSchema.default(emptyImage),

    cardImage: contentImageSchema.default(emptyImage),

    specifications: z.array(specificationSchema).max(30).default([]),

    pros: z.array(z.string().trim().min(1).max(300)).max(20).default([]),

    cons: z.array(z.string().trim().min(1).max(300)).max(20).default([]),

    bestFor: z.array(z.string().trim().min(1).max(200)).max(20).default([]),

    notSuitableFor: z
      .array(z.string().trim().min(1).max(200))
      .max(20)
      .default([]),

    verdict: z.string().trim().max(2000).default(""),

    // Optional Markdown review article.
    reviewContent: z.string().trim().max(100000).default(""),

    asin: z.string().trim().max(20).default(""),

    amazonUrl: z.union([amazonAffiliateUrlSchema, z.literal("")]).default(""),

    status: z.enum(["draft", "published", "archived"]).default("draft"),

    featured: z.boolean().default(false),

    seo: z.object({
      metaTitle: z.string().trim().max(70).default(""),
      metaDescription: z.string().trim().max(170).default(""),
    }),
  })
  .superRefine((product, context) => {
    // A published product must have an Amazon affiliate URL.
    if (product.status === "published" && !product.amazonUrl) {
      context.addIssue({
        code: "custom",
        path: ["amazonUrl"],
        message: "An Amazon affiliate URL is required to publish a product.",
      });
    }
  });

export type ProductInput = z.infer<typeof productSchema>;
