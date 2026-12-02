import mongoose from "mongoose";

// Serverless-safe: connection ko global me cache karte hain taake har
// invocation par naya connection na bane, aur fail hone par process.exit
// na ho (warna Vercel par FUNCTION_INVOCATION_FAILED aata hai).
let cached = globalThis.__mongoose;
if (!cached) cached = globalThis.__mongoose = { conn: null, promise: null };

export default async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => {
        console.log("MongoDB connected");
        return m;
      })
      .catch((err) => {
        cached.promise = null; // next request retry kare
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
