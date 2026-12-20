import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase, stopInMemoryDatabase } from './config/db.js';
import { seedIfEmpty } from './scripts/seedData.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobtrail';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const USE_IN_MEMORY_DB = process.env.USE_IN_MEMORY_DB === 'true';

async function startServer() {
  try {
    await connectDatabase(MONGODB_URI, { useInMemory: USE_IN_MEMORY_DB });
    console.log(
      USE_IN_MEMORY_DB
        ? 'Connected to in-memory MongoDB (local dev mode)'
        : 'Connected to MongoDB'
    );

    if (USE_IN_MEMORY_DB) {
      const seededCount = await seedIfEmpty();
      if (seededCount > 0) {
        console.log(`Seeded ${seededCount} sample job applications.`);
      }
    }

    const app = createApp({ clientOrigin: CLIENT_ORIGIN });
    const server = app.listen(PORT, () => {
      console.log(`JobTrail API running on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received, shutting down gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        await stopInMemoryDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
