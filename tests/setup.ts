import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach } from "vitest";

const baseUri =
  process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017/glowratio_test";
const workerId = process.env.VITEST_POOL_ID || process.env.VITEST_WORKER_ID;

// Each isolated test worker gets its own database so file-level cleanup can
// never delete another test file's data.
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI
  ? baseUri
  : workerId
    ? `${baseUri}_${workerId}`
    : baseUri;
process.env.AUTH_SECRET = "test-only-glowratio-secret-please-change";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.SMTP_HOST = "";
process.env.DISABLE_EMAIL = "true";

import { connectDB } from "../lib/db/connect";

beforeAll(async () => {
  await connectDB();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db?.collections();
  if (!collections) return;
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
