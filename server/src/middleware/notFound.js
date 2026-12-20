import { ApiError } from '../utils/ApiError.js';

/**
 * Handles unmatched API endpoints with a structured 404 error.
 */
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
