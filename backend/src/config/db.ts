// Database configuration — will be expanded in Phase 2
import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/chatterbox'
    );
    console.info(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Graceful shutdown
mongoose.connection.on('disconnected', () => {
  console.info('📡 MongoDB disconnected');
});

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.info('MongoDB connection closed due to app termination');
  process.exit(0);
});

export default connectDB;
