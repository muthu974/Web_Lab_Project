import mongoose from "mongoose";

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Return the current Mongoose connection status and numeric readyState.
 */
export function getDbStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[readyState] ?? "unknown",
    readyState,
  };
}

/**
 * Connect to MongoDB using MONGO_URI.
 * In development, logs a warning instead of crashing if MongoDB is offline
 * so /api/health remains testable during Phase 1.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    const message = "[db] MONGO_URI is not set; continuing without database connection.";
    if (process.env.NODE_ENV === "production") {
      throw new Error(message);
    }
    console.warn(message);
    return null;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    if (process.env.NODE_ENV === "production") {
      console.error("[db] MongoDB connection failed in production:", error.message);
      throw error;
    }
    console.warn(
      `[db] MongoDB is not reachable (${error.message}). Continuing in development mode so /api/health stays available.`
    );
    return null;
  }
}
