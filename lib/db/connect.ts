import mongoose from "mongoose";
import { getMongoUri } from "@/lib/env";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  transactionSupport?: boolean;
};

// Next.js hot reload re-evaluates modules. Keeping the cache on globalThis
// avoids opening a new connection on every reload in development.
const globalWithMongoose = globalThis as typeof globalThis & {
  __glowratioMongoose?: MongooseCache;
};

const cache: MongooseCache =
  globalWithMongoose.__glowratioMongoose ??
  (globalWithMongoose.__glowratioMongoose = {
    conn: null,
    promise: null,
  });

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;

  // A disconnected connection can remain in the cache after tests, restarts
  // or a transient failure. Reset it and reconnect instead of returning it.
  if (cache.conn && mongoose.connection.readyState !== 1) {
    cache.conn = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5_000,
      maxPoolSize: 10,
      autoIndex: process.env.NODE_ENV !== "production",
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}

/**
 * Transactions require a replica set (rs0) or a mongos router. Standalone
 * servers still work: allocation falls back to an atomic counter update.
 */
export async function supportsTransactions(): Promise<boolean> {
  const connection = await connectDB();
  if (cache.transactionSupport !== undefined) {
    return cache.transactionSupport;
  }

  try {
    const admin = connection.connection.db?.admin();
    if (!admin) return false;
    const hello = (await admin.command({ hello: 1 })) as { setName?: string };
    cache.transactionSupport = Boolean(hello.setName);
  } catch {
    cache.transactionSupport = false;
  }

  return cache.transactionSupport;
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
