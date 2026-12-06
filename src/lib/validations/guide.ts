import { z } from "zod";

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

export const guideSchema = z.object({
  title: z.string().trim().min(2).max(150),

  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens only.",
    ),

  description: z.string().trim().min(10).max(300),

  category: z.string().trim().min(1).max(100),

  readTime: z.string().trim().max(30).default(""),

  coverImage: contentImageSchema.default(emptyImage),

  cardImage: contentImageSchema.default(emptyImage),

  content: z.string().trim().min(1).max(100000),

  featured: z.boolean().default(false),

  icon: z.string().trim().max(10).default("📖"),

  status: z.enum(["draft", "published", "archived"]).default("draft"),

  seo: z
    .object({
      metaTitle: z.string().trim().max(70).default(""),
      metaDescription: z.string().trim().max(170).default(""),
    })
    .default({
      metaTitle: "",
      metaDescription: "",
    }),
});

export type GuideInput = z.infer<typeof guideSchema>;
