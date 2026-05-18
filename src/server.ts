import app from './app';
import { config } from '@config/environment';
import databaseManager from '@config/database';
import redisManager from '@config/redis';
import logger from '@shared/utils/logger';

class Server {
  private port: number;

  constructor() {
    this.port = config.port;
  }

  /**
   * Initialize all connections and start server
   */
  public async start(): Promise<void> {
    try {
      // Connect to MongoDB
      await databaseManager.connectMaster();

      // Connect to Redis (optional - server will start even if Redis fails)
      try {
        await redisManager.connect();
      } catch (error) {
        logger.warn('Redis connection failed, continuing without Redis:', error);
      }

      // Start Express server
      app.listen(this.port, () => {
        logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 ${config.appName.padEnd(54)} ║
║                                                               ║
║   Environment: ${config.env.toUpperCase().padEnd(47)} ║
║   Port: ${this.port.toString().padEnd(54)} ║
║   Version: ${config.apiVersion.padEnd(51)} ║
║                                                               ║
║   📚 API Documentation: http://localhost:${this.port}/api/${config.apiVersion}/docs    ║
║   ❤️  Health Check: http://localhost:${this.port}/health            ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
        `);
      });

      // Graceful shutdown handlers
      process.on('SIGTERM', () => this.gracefulShutdown('SIGTERM'));
      process.on('SIGINT', () => this.gracefulShutdown('SIGINT'));

      // Handle uncaught exceptions
      process.on('uncaughtException', (error: Error) => {
        console.error('[CRASH] Uncaught Exception:', error);
        logger.error('Uncaught Exception:', error);
        this.gracefulShutdown('uncaughtException', true);
      });

      // Handle unhandled promise rejections
      process.on('unhandledRejection', (reason: any) => {
        console.error('[CRASH] Unhandled Rejection:', reason);
        logger.error('Unhandled Rejection:', reason);
        this.gracefulShutdown('unhandledRejection', true);
      });
    } catch (error) {
      console.error('[CRASH] Failed to start server:', error);
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown
   */
  private async gracefulShutdown(signal: string, isCrash = false): Promise<void> {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    try {
      // Close database connections
      await databaseManager.disconnect();

      // Close Redis connection
      await redisManager.disconnect();

      logger.info('All connections closed. Exiting process.');
      process.exit(isCrash ? 1 : 0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new Server();
server.start();
