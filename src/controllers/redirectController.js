import { resolveShortId } from "../services/urlService.js";
import { trackClick } from "../services/analyticsService.js";

function getClientIp(req) {
  // Render/most proxies provide x-forwarded-for; Express doesn't parse it by default.
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.length > 0) return xff.split(",")[0].trim();
  return req.ip;
}

export async function redirectToOriginal(req, res) {
  const { shortId } = req.params;
  const { originalUrl } = await resolveShortId(shortId);

  // Fire-and-forget analytics (don't add latency to redirect).
  trackClick(shortId, { ip: getClientIp(req), userAgent: req.get("user-agent") ?? undefined }).catch(
    () => {},
  );

  res.redirect(302, originalUrl);
}

