import { z } from "zod";

export const homepageShowcaseItemSchema = z.object({
  category: z.string().trim().min(1, "Category is required."),
  image: z.string().trim().url("A valid image URL is required."),
});

export const homepageShowcaseSchema = z.object({
  items: z.array(homepageShowcaseItemSchema),
});