/**
 * Reusable Zod validation middleware for body, query, and params.
 * Forwards ZodError directly to the global errorHandler.
 */
function validate(schemas) {
  return async (req, _res, next) => {
    try {
      if (schemas.body) {
        req.body = await schemas.body.parseAsync(req.body);
      }
      if (schemas.query) {
        req.query = await schemas.query.parseAsync(req.query);
      }
      if (schemas.params) {
        req.params = await schemas.params.parseAsync(req.params);
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { validate };
