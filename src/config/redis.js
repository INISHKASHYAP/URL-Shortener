import { Redis } from "@upstash/redis";
import { createClient } from "redis";
import { env } from "./env.js";

let redisClient = null;

export function getRedis() {
  return redisClient;
}

export async function initRedis() {
  if (redisClient) return redisClient;

  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    const upstash = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
    redisClient = upstash;
  } else if (env.REDIS_URL?.startsWith("redis://")) {
    const client = createClient({ url: env.REDIS_URL });
    client.on("error", () => {});
    await client.connect();

    // Normalize to the subset of commands we use.
    redisClient = {
      get: (key) => client.get(key),
      setex: (key, ttlSeconds, value) => client.setEx(key, ttlSeconds, value),
      ping: () => client.ping(),
      disconnect: () => client.disconnect(),
    };
  } else if (env.REDIS_URL?.startsWith("https://") && env.UPSTASH_REDIS_REST_TOKEN) {
    // Allow users to just set REDIS_URL to the Upstash REST URL.
    redisClient = new Redis({ url: env.REDIS_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
  } else {
    console.warn("Redis not configured; running without cache");
    redisClient = null;
    return null;
  }

  // Lightweight connectivity check (Upstash supports PING via REST)
  await redisClient.ping();
  console.log("Redis connected");
  return redisClient;
}

