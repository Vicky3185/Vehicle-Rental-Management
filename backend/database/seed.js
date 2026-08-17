const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./db');
const dbMemoryService = require('../services/dbMemoryService');

const runSeed = async () => {
  console.log('🌱 Initializing Database Seeding...');
  await connectDB();
  
  if (dbMemoryService.isInMemoryMode()) {
    console.log('✅ In-Memory Data Seeded Successfully!');
  } else {
    console.log('✅ Live MongoDB Seeding placeholder.');
  }
  process.exit(0);
};

runSeed();
