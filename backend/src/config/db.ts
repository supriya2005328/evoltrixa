import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;
let isInMemory = false;

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  try {
    mongoose.set('strictQuery', true);
    
    // First try connecting to the configured MongoDB URI with a 2-second timeout
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    
    isConnected = true;
    isInMemory = false;
    console.log(`[Database] Connected to external MongoDB at ${env.MONGODB_URI}`);
  } catch (err) {
    console.warn(`[Database] Could not connect to MongoDB at ${env.MONGODB_URI}. Attempting in-memory fallback...`);
    
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000,
        },
      });
      const uri = mongod.getUri();
      
      await mongoose.connect(uri);
      isConnected = true;
      isInMemory = true;
      console.log(`[Database] Running with in-memory MongoDB at ${uri}`);
    } catch (memErr) {
      console.error('[Database] Failed to initialize in-memory MongoDB fallback:', memErr);
      throw memErr;
    }
  }
}

export function getDatabaseStatus() {
  return {
    connected: isConnected,
    isInMemory,
    uri: isInMemory ? 'memory://local-instance' : env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'),
    readyState: mongoose.connection.readyState,
  };
}

export async function disconnectDB(): Promise<void> {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
