import mongoose from 'mongoose';
import { config } from './config';

export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env['NODE_ENV'] === 'test' 
      ? config.database.testUri 
      : config.database.uri;

    await mongoose.connect(mongoUri);
    
    console.log(`✅ MongoDB connected successfully to ${process.env['NODE_ENV'] === 'test' ? 'test' : 'main'} database`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB disconnected successfully');
  } catch (error) {
    console.error('❌ MongoDB disconnection error:', error);
  }
};

export const clearDatabase = async (): Promise<void> => {
  if (process.env['NODE_ENV'] !== 'test') {
    throw new Error('Database clearing is only allowed in test environment');
  }
  
  try {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key]?.deleteMany({});
    }
    console.log('✅ Test database cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing test database:', error);
    throw error;
  }
};