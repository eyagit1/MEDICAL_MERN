const mongoose = require("mongoose");

async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is missing from the environment variables (.env)");
  }
  await mongoose.connect(uri);
  console.log("MongoDB connection established");
}

module.exports = connectDB;
