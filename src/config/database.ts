import mongoose from 'mongoose';
import config from './config';
import logger from '../middleware/logger';

declare global {
  // eslint-disable-next-line no-var
  var mongooseConnection: mongoose.Connection | undefined;
}

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(config.database.url);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    
    // Store connection globally in development
    if (config.node_env !== 'production') {
      globalThis.mongooseConnection = conn.connection;
    }
  } catch (error) {
    logger.error(`MongoDB connection error: ${error}`);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  logger.error(`MongoDB error: ${error}`);
});

export default connectDB;
