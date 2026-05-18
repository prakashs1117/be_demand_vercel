import mongoose from 'mongoose';
import { config } from './environment';
import logger from '@shared/utils/logger';

class DatabaseManager {
  private static instance: DatabaseManager;
  private masterConnection: mongoose.Connection | null = null;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  /**
   * Connect to the master database
   */
  public async connectMaster(): Promise<void> {
    try {
      const baseUri = config.mongodb.uri;
      const [uriBase, uriQuery] = baseUri.includes('?')
        ? baseUri.split('?')
        : [baseUri, ''];
      const uri = uriQuery
        ? `${uriBase}${config.mongodb.defaultDb}?${uriQuery}`
        : `${uriBase}${config.mongodb.defaultDb}`;

      await mongoose.connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      this.masterConnection = mongoose.connection;

      // Connection event handlers
      this.masterConnection.on('connected', () => {
        logger.info('Master MongoDB connected successfully');
      });

      this.masterConnection.on('error', (err) => {
        logger.error('Master MongoDB connection error:', err);
      });

      this.masterConnection.on('disconnected', () => {
        logger.warn('Master MongoDB disconnected');
      });

      // Graceful shutdown
      process.on('SIGINT', async () => {
        await this.disconnect();
        process.exit(0);
      });

      logger.info(`Connected to master database: ${config.mongodb.defaultDb}`);
    } catch (error) {
      logger.error('Failed to connect to master database:', error);
      throw error;
    }
  }

  /**
   * Get master connection
   */
  public getMasterConnection(): mongoose.Connection {
    if (!this.masterConnection) {
      throw new Error('Master database not connected');
    }
    return this.masterConnection;
  }

  /**
   * Disconnect from database
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.masterConnection) {
        await this.masterConnection.close();
        logger.info('Master database connection closed');
      }
    } catch (error) {
      logger.error('Error closing master database connection:', error);
      throw error;
    }
  }

  /**
   * Check database health
   */
  public async checkHealth(): Promise<boolean> {
    try {
      if (!this.masterConnection) {
        return false;
      }
      const state = this.masterConnection.readyState;
      return state === 1; // 1 means connected
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }
}

export default DatabaseManager.getInstance();
