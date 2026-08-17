const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/antigravity_rental';
    console.log(`[DB] Attempting connection to MongoDB at: ${connStr}`);
    
    // Set connection timeout to 2.5 seconds to fall back quickly if local mongodb is not running
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 2500,
    });
    
    console.log(`[DB] Connected to MongoDB Host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`[DB] Local MongoDB connection failed (${error.message}). Initializing MongoMemoryServer fallback...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(mongoUri);
      console.log(`[DB] MongoMemoryServer initialized & connected successfully at: ${mongoUri}`);
      return conn;
    } catch (memErr) {
      console.error(`[DB] Fatal error initializing database: ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
