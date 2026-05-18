import app from './app';
import { config } from '@config/environment';
import logger from '@shared/utils/logger';

class LocalServer {
  private port: number;

  constructor() {
    this.port = config.port;
  }

  /**
   * Start server without database connections (local development mode)
   */
  public async start(): Promise<void> {
    try {
      logger.info('Starting server in LOCAL mode (no database connections)...');

      // Start Express server
      app.listen(this.port, () => {
        console.log("@123 ---- ")
        logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 ${config.appName.padEnd(54)} ║
║                                                               ║
║   Mode: LOCAL (No DB) ${' '.repeat(39)}║
║   Environment: ${config.env.toUpperCase().padEnd(47)} ║
║   Port: ${this.port.toString().padEnd(54)} ║
║   Version: ${config.apiVersion.padEnd(51)} ║
║                                                               ║
║   📚 API Documentation: http://localhost:${this.port}/api/${config.apiVersion}/docs    ║
║   ❤️  Health Check: http://localhost:${this.port}/health            ║
║                                                               ║
║   ⚠️  MongoDB: DISABLED                                       ║
║   ⚠️  Redis: DISABLED                                         ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
        `);
      });

      // Graceful shutdown handlers
      process.on('SIGTERM', () => this.gracefulShutdown('SIGTERM'));
      process.on('SIGINT', () => this.gracefulShutdown('SIGINT'));

      // Handle uncaught exceptions
      process.on('uncaughtException', (error: Error) => {
        logger.error('Uncaught Exception:', error);
        this.gracefulShutdown('uncaughtException');
      });

      // Handle unhandled promise rejections
      process.on('unhandledRejection', (reason: any) => {
        logger.error('Unhandled Rejection:', reason);
        this.gracefulShutdown('unhandledRejection');
      });
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown
   */
  private async gracefulShutdown(signal: string): Promise<void> {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    try {
      logger.info('Server shutdown complete. Exiting process.');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new LocalServer();
server.start();
