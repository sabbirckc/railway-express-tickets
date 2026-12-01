import { MongoClient, type Db } from 'mongodb';
import { env } from './env.js';

let client: MongoClient | null = null;
let database: Db | null = null;

/**
 * Connects to MongoDB Atlas (or configured MONGODB_URL) and caches the Db instance.
 */
export async function connectDB(): Promise<Db> {
  if (database) {
    return database;
  }

  if (!env.mongodbUrl) {
    throw new Error('MONGODB_URL environment variable is not configured.');
  }

  client = new MongoClient(env.mongodbUrl);
  await client.connect();
  database = client.db(env.dbName);
  return database;
}

/**
 * Returns the active Db instance. Throws if connectDB() has not been called.
 */
export function getDB(): Db {
  if (!database) {
    throw new Error('Database has not been initialized. Call connectDB() first.');
  }
  return database;
}

/**
 * Gracefully closes the MongoDB client connection.
 */
export async function closeDB(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}
