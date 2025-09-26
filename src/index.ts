import app from './app';
import config from './config/config';
import logger from './middleware/logger';
import connectDB from './config/database';

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDB();

    const server = app.listen(Number(config.server.port), () => {
      logger.log('info', `Server is running on Port: ${config.server.port}`);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received.');
      logger.info('Closing server.');
      server.close((err) => {
        logger.info('Server closed.');
        // eslint-disable-next-line no-process-exit
        process.exit(err ? 1 : 0);
      });
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    // eslint-disable-next-line no-process-exit
    process.exit(1);
  }
};

void startServer();
