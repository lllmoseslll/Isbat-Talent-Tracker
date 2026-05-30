import 'dotenv/config';
import './config/env';
import app from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { logger } from './utils/logger';
import { env } from './config/env';

const PORT = parseInt(env.PORT);

async function start(): Promise<void> {
  await connectDatabase();

  const server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${env.NODE_ENV}]`);
    logger.info(`API: http://localhost:${PORT}/api/v1/health`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received — shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled rejection:', String(err));
    server.close(() => process.exit(1));
  });
}

start().catch((err) => {
  logger.error('Failed to start:', String(err));
  process.exit(1);
});
