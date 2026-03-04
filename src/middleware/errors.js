export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Not found" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = typeof err?.status === "number" ? err.status : 500;
  const message = status >= 500 ? "Internal server error" : err?.message ?? "Request error";
  const details = status < 500 ? err?.details : undefined;

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(status).json(details ? { error: message, details } : { error: message });
}

