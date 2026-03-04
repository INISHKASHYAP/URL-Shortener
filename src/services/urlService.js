import { nanoid } from "nanoid";
import { UrlModel } from "../models/Url.js";
import { env } from "../config/env.js";
import { getRedis } from "../config/redis.js";

const SHORT_ID_LENGTH = 7;

function isDuplicateKeyError(err) {
  return err?.code === 11000;
}

export async function createOrGetShortIdForUrl(normalizedOriginalUrl) {
  const existing = await UrlModel.findOne({ originalUrl: normalizedOriginalUrl })
    .select({ shortId: 1 })
    .lean()
    .exec();

  if (existing?.shortId) return existing.shortId;

  // Retry on rare collisions (unique index on shortId guarantees correctness).
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const shortId = nanoid(SHORT_ID_LENGTH);
    try {
      await UrlModel.create({ shortId, originalUrl: normalizedOriginalUrl });
      return shortId;
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }

  const err = new Error("Failed to generate unique shortId");
  err.status = 500;
  throw err;
}

export async function resolveShortId(shortId) {
  const redis = getRedis();
  const cacheKey = `url:${shortId}`;

  if (redis) {
    const cached = await redis.get(cacheKey);
    if (typeof cached === "string" && cached.length > 0) {
      return { originalUrl: cached, cacheHit: true };
    }
  }

  const doc = await UrlModel.findOne({ shortId })
    .select({ originalUrl: 1 })
    .lean()
    .exec();

  if (!doc?.originalUrl) {
    const err = new Error("Short URL not found");
    err.status = 404;
    throw err;
  }

  if (redis) {
    await redis.setex(cacheKey, env.CACHE_TTL_SECONDS, doc.originalUrl);
  }

  return { originalUrl: doc.originalUrl, cacheHit: false };
}

