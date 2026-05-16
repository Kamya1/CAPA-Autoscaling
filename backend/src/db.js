import mongoose from 'mongoose';

export async function connectDb(uri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log('[db] connected');
  } catch (error) {
    console.warn('[db] unavailable, running with in-memory live state:', error.message);
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
