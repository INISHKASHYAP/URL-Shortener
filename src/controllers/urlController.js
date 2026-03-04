import { z } from "zod";
import { env } from "../config/env.js";
import { normalizeOriginalUrl, buildShortUrl } from "../utils/url.js";
import { createOrGetShortIdForUrl } from "../services/urlService.js";

export const shortenBodySchema = z.object({
  originalUrl: z.string().min(1),
});

export async function shortenUrl(req, res) {
  const normalized = normalizeOriginalUrl(req.body.originalUrl);
  const shortId = await createOrGetShortIdForUrl(normalized);
  const shortUrl = buildShortUrl(env.BASE_URL, shortId);
  res.status(201).json({ shortUrl });
}

