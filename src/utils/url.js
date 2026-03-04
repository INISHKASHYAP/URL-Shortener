const HTTP_PROTOCOLS = new Set(["http:", "https:"]);

export function normalizeOriginalUrl(input) {
  const trimmed = input.trim();
  const parsed = new URL(trimmed);
  if (!HTTP_PROTOCOLS.has(parsed.protocol)) {
    const err = new Error("URL must start with http:// or https://");
    err.status = 400;
    throw err;
  }
  // URL.toString() normalizes escaping and trailing slash behavior consistently.
  return parsed.toString();
}

export function buildShortUrl(baseUrl, shortId) {
  return new URL(`/${shortId}`, baseUrl).toString();
}

