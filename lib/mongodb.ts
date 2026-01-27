import mongoose, { Connection, ConnectOptions } from "mongoose";

/**
 * MongoDB Connection Module
 *
 * This module establishes and manages a singleton MongoDB connection using Mongoose.
 * It implements connection caching to prevent multiple connections during development
 * when Next.js hot-reloads the application.
 */

// Retrieve the MongoDB connection URI from environment variables
const MONGODB_URI_RAW = process.env.MONGODB_URI;

// Validate that the MongoDB URI is defined
if (!MONGODB_URI_RAW) {
    throw new Error(
        "Please define the MONGODB_URI environment variable in your .env.local file"
    );
}

// After validation, we know MONGODB_URI is definitely a string
const MONGODB_URI: string = MONGODB_URI_RAW;

/**
 * Type definition for the cached mongoose connection.
 * - conn: The active mongoose connection (null if not yet established)
 * - promise: The pending connection promise (null if no connection attempt in progress)
 */
interface MongooseCache {
    conn: Connection | null;
    promise: Promise<typeof mongoose> | null;
}

/**
 * Extend the global namespace to include the mongoose cache.
 * This prevents TypeScript errors when accessing the global cache.
 */
declare global {
    // eslint-disable-next-line no-var
    var mongoose: MongooseCache | undefined;
}

/**
 * Initialize the cached connection object.
 * In development, we reuse the cached connection across hot-reloads.
 * In production, a new connection is established per cold start.
 */
const cached: MongooseCache = global.mongoose ?? { conn: null, promise: null };

// Persist the cache in the global object during development
if (process.env.NODE_ENV !== "production") {
    global.mongoose = cached;
}

/**
 * Mongoose connection options for optimal performance and reliability.
 */
const connectionOptions: ConnectOptions = {
    bufferCommands: false, // Disable command buffering for better error handling
    maxPoolSize: 10, // Maximum number of socket connections
};

/**
 * Establishes a connection to MongoDB using Mongoose.
 *
 * This function implements a singleton pattern to ensure only one connection
 * is active at any time. If a connection already exists, it returns the cached
 * connection. If a connection attempt is in progress, it awaits that promise.
 *
 * @returns {Promise<Connection>} The active MongoDB/Mongoose connection
 * @throws {Error} If the connection fails or MONGODB_URI is not defined
 *
 * @example
 * ```typescript
 * import dbConnect from "@/lib/mongodb";
 *
 * export async function GET() {
 *   await dbConnect();
 *   // Your database operations here
 * }
 * ```
 */
async function dbConnect(): Promise<Connection> {
    // Return the existing connection if already established
    if (cached.conn) {
        return cached.conn;
    }

    // If no connection promise exists, create a new connection attempt
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, connectionOptions);
    }

    try {
        // Wait for the connection to be established
        const mongooseInstance = await cached.promise;
        // Cache the connection for future use
        cached.conn = mongooseInstance.connection;
    } catch (error) {
        // Reset the promise on failure to allow retry attempts
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}

export default dbConnect;
