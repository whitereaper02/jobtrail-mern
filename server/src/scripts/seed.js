import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Application } from '../models/Application.js';
import { SEED_APPLICATIONS } from './seedData.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobtrail';

async function runSeed() {
  await connectDatabase(MONGODB_URI);
  await Application.deleteMany({});
  const inserted = await Application.insertMany(SEED_APPLICATIONS);
  console.log(`Seeded ${inserted.length} job applications.`);
  await mongoose.connection.close();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
