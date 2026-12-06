import { z } from "zod";

export const showcaseCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must contain at least 2 characters.")
    .max(100, "Category name is too long."),

  slug: z
    .string()
    .trim()
    .min(2, "Category slug must contain at least 2 characters.")
    .max(120, "Category slug is too long.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens only.",
    ),

  displayOrder: z.number().int().min(0).default(0),

  status: z.enum(["active", "inactive"]).default("active"),
});