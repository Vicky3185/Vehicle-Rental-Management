const mongoose = require('mongoose');
const config = require('../config/config');
const dbMemoryService = require('../services/dbMemoryService');

const connectDB = async () => {
  try {
    // Attempt Mongoose connection with 3 sec timeout
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    dbMemoryService.setInMemoryMode(false);
  } catch (error) {
    console.warn(`⚠️ Local MongoDB server connection failed: (${error.message})`);
    console.warn(`🚀 Activating fallback In-Memory Database engine so app works smoothly...`);
    dbMemoryService.setInMemoryMode(true);
    await dbMemoryService.seedInitialData();
  }
};

module.exports = connectDB;
