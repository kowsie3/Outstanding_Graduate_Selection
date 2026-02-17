import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: process.env.MONGO_DB_NAME || "studentdb",
      serverSelectionTimeoutMS: 10000,
      retryWrites: true,
      w: 'majority'
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    console.error('Connection details:', {
      uri: process.env.MONGO_URI ? 'Set' : 'Not set',
      dbName: process.env.MONGO_DB_NAME
    });
    process.exit(1);
  }
};

export default connectDB;
