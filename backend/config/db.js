const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas (or local MongoDB if configured).
 * Returns true if connected, or false if MONGO_URI is missing/unconfigured
 * so the server can surface a clear setup message without crashing abruptly.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (
    !mongoUri ||
    mongoUri.includes('<username>') ||
    mongoUri.includes('<password>')
  ) {
    console.warn(
      '\n[SPORTIVO DB] MONGO_URI is not configured in backend/.env.'
    );
    console.warn(
      '[SPORTIVO DB] Running in setup-required state. Add MONGO_URI to backend/.env and run "npm run seed" to populate MongoDB.\n'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`[SPORTIVO DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[SPORTIVO DB] Connection error: ${error.message}`);
    return false;
  }
};

module.exports = connectDB;
