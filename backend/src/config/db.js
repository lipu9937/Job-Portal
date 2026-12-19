import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
  } catch (err) {
    throw new Error(
      `Could not connect to MongoDB at "${env.mongoUri}". Start MongoDB or fix MONGODB_URI in backend/.env. (${err.message})`
    );
  }
  console.log('MongoDB connected');
}
