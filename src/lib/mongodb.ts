
import mongoose from "mongoose";

// Read the MongoDB connection string from environment variables.
const MONGODB_URI = process.env.MONGODB_URI?.trim() ?? " ";

// Fail early if the connection string is missing.
if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable in .env.local"
  );
}

// Define the cached connection type.
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Reuse the connection during Next.js development hot reloads.
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Initialize the cache once.
const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

/**
 * Establishes a MongoDB connection or returns the existing connection.
 */
async function connectDB(): Promise<typeof mongoose> {
  // Return the existing connection if available.
  if (cached.conn) {
    return cached.conn;
  }

  // Create a connection promise only once.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Allow a future request to retry the connection.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectDB;
