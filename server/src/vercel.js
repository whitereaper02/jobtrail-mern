import { createApp } from './app.js';
import { ensureDatabaseConnection } from './config/db.js';
import { ApiError } from './utils/ApiError.js';

async function requireDatabase(req, res, next) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return next(
      new ApiError(
        503,
        'Database not configured. Add MONGODB_URI (MongoDB Atlas connection string) in Vercel Environment Variables and redeploy.'
      )
    );
  }

  try {
    await ensureDatabaseConnection(uri);
    return next();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return next(new ApiError(503, 'Unable to connect to MongoDB. Please try again.'));
  }
}

const app = createApp({
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  dbMiddleware: requireDatabase,
});

export default app;
