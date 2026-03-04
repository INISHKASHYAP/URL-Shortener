import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),

  MONGODB_URI: z.string().min(1),

  // Upstash Redis REST URL and token (preferred)
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),

  // Back-compat: accept REDIS_URL if user provides it
  // - Upstash REST: https://... (with token)
  // - Local/standard Redis: redis://localhost:6379
  REDIS_URL: z.string().optional(),

  BASE_URL: z.string().url(),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 24),

  RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),

  CORS_ORIGIN: z.string().default("*")
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;

