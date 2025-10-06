const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URL = process.env.MONGO_URL;

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log('✅ MongoDB connected successfully...');
  } catch (err) {
    console.error('❌ DB not connected. Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
