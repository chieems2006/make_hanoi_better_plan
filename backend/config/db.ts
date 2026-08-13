import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export async function connectDB(): Promise<void> {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (mongoUri) {
      console.log('Connecting to MongoDB via URI...');
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB successfully.');
      return;
    }

    // Fallback or attempt local MongoDB first, otherwise use MongoMemoryServer
    try {
      console.log('Attempting local MongoDB connection...');
      await mongoose.connect('mongodb://127.0.0.1:27017/make_hn_better', {
        serverSelectionTimeoutMS: 2000,
      });
      console.log('Connected to local MongoDB.');
    } catch {
      console.log('Local MongoDB not available. Starting in-memory MongoDB server...');
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServer.getUri();
      await mongoose.connect(memoryUri);
      console.log('Connected to in-memory MongoDB server successfully.');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
}
