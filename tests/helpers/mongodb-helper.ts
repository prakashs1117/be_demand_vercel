/**
 * MongoDB Memory Server Helper
 * Provides in-memory MongoDB for fast, isolated integration tests
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongoServer: MongoMemoryServer;

/**
 * Connect to in-memory MongoDB instance
 * Call this in beforeAll() hook
 */
export const connectDB = async (): Promise<void> => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  await mongoose.connect(mongoUri);
};

/**
 * Drop all collections and clear data
 * Call this in afterEach() to ensure test isolation
 */
export const clearDB = async (): Promise<void> => {
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

/**
 * Close MongoDB connection and stop server
 * Call this in afterAll() hook
 */
export const closeDB = async (): Promise<void> => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
};

/**
 * Get current MongoDB URI (useful for debugging)
 */
export const getMongoUri = (): string => {
  return mongoServer?.getUri() || '';
};
