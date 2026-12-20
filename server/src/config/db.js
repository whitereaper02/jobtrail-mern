import mongoose from 'mongoose';

let activeMemoryServer = null;
let connectionPromise = null;

/**
 * Connects Mongoose to MongoDB, optionally starting an in-memory MongoDB instance for local dev.
 */
export async function connectDatabase(uri, { useInMemory = false } = {}) {
  let targetUri = uri;

  if (useInMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    activeMemoryServer = await MongoMemoryServer.create();
    targetUri = activeMemoryServer.getUri();
  }

  if (!targetUri) {
    throw new Error('MONGODB_URI environment variable is not set.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(targetUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Lazily connects and caches the MongoDB connection across serverless invocations.
 */
export async function ensureDatabaseConnection(uri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!uri) {
    return null;
  }

  if (!connectionPromise) {
    mongoose.set('strictQuery', true);
    connectionPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .then((instance) => instance.connection)
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}

/**
 * Stops the in-memory MongoDB instance if one was started.
 */
export async function stopInMemoryDatabase() {
  if (activeMemoryServer) {
    await activeMemoryServer.stop();
    activeMemoryServer = null;
  }
}

/**
 * Returns human-readable MongoDB connection state for health diagnostics.
 */
export function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return states[mongoose.connection.readyState] || 'unknown';
}
