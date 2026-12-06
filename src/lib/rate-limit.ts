
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

// Contact form: maximum 5 submissions per 15 minutes.
export const contactRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "techfinds:contact",
});

// Admin login: maximum 5 attempts per 15 minutes.
// Uses a separate Redis prefix so it doesn't affect contact submissions.
export const adminLoginRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "techfinds:admin-login",
});
