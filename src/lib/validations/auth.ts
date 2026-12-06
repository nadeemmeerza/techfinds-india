
import { z } from "zod";

// Validation rules for administrator login.
export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(254, "Email is too long")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

// Derive the TypeScript type directly from the schema.
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
