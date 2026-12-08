import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI.
 * If local MongoDB is unavailable and USE_MEMORY_DB_FALLBACK !== 'false',
 * spins up an in-memory MongoDB server so the app works immediately in demos/interviews.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jewellery_erp';
  const allowFallback = process.env.USE_MEMORY_DB_FALLBACK !== 'false';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[DB] Connected to MongoDB: ${mongoUri}`);
    return { mode: 'external', uri: mongoUri };
  } catch (err) {
    if (!allowFallback) {
      console.error('[DB] Failed to connect to MongoDB:', err.message);
      throw err;
    }

    console.warn(`[DB] Could not reach ${mongoUri} (${err.message}). Starting mongodb-memory-server fallback...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[DB] Connected to in-memory MongoDB: ${memUri}`);
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
