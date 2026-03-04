export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const err = new Error("Invalid request body");
      err.status = 400;
      err.details = parsed.error.flatten();
      return next(err);
    }
    req.body = parsed.data;
    return next();
  };
}

