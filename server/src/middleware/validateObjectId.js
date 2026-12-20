import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

/**
 * Rejects malformed MongoDB ObjectIds before hitting controllers or database queries.
 */
export function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new ApiError(400, `Invalid application ID: '${value}'.`));
    }
    return next();
  };
}
