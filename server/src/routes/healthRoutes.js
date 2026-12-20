import { Router } from 'express';
import { ensureDatabaseConnection, getDatabaseStatus } from '../config/db.js';

const router = Router();

router.get('/', async (req, res) => {
  if (getDatabaseStatus() !== 'connected' && process.env.MONGODB_URI && process.env.VERCEL) {
    try {
      await ensureDatabaseConnection(process.env.MONGODB_URI);
    } catch {
      // Report disconnected status cleanly below
    }
  }

  const rawStatus = getDatabaseStatus();
  const isHealthy = rawStatus === 'connected';
  const dbStatus =
    !isHealthy && process.env.VERCEL && !process.env.MONGODB_URI
      ? 'not_configured'
      : rawStatus;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: 'jobtrail-api',
    database: dbStatus,
    ...(dbStatus === 'not_configured'
      ? {
          message:
            'MONGODB_URI is not configured yet. Add your MongoDB Atlas connection string in Vercel Environment Variables and redeploy.',
        }
      : {}),
    timestamp: new Date().toISOString(),
  });
});

export default router;
