import mongoose, { Connection } from 'mongoose';
import { config } from '@config/environment';
import logger from '@shared/utils/logger';

/**
 * Multi-Tenant Database Manager
 * Manages separate database connections for each tenant using the database-per-tenant strategy.
 * Each tenant gets an isolated MongoDB database with automatic provisioning and connection pooling.
 *
 * @class TenantManager
 * @example
 * // Get tenant database connection
 * const connection = await tenantManager.getTenantConnection('tenant123');
 *
 * // Get tenant-specific model
 * const UserModel = tenantManager.getTenantModel('tenant123', 'User', UserSchema);
 */
class TenantManager {
  private static instance: TenantManager;
  private tenantConnections: Map<string, Connection> = new Map();
  private connectionCache: Map<string, Promise<Connection>> = new Map();

  private constructor() {}

  public static getInstance(): TenantManager {
    if (!TenantManager.instance) {
      TenantManager.instance = new TenantManager();
    }
    return TenantManager.instance;
  }

  /**
   * Get or create a tenant-specific database connection
   * Returns existing connection if available, otherwise creates new one
   *
   * @param {string} tenantId - Unique identifier for the tenant
   * @returns {Promise<Connection>} Mongoose connection for the tenant database
   * @throws {Error} If connection fails
   * @example
   * const connection = await tenantManager.getTenantConnection('tenant_123');
   */
  public async getTenantConnection(tenantId: string): Promise<Connection> {
    // Check if connection already exists
    if (this.tenantConnections.has(tenantId)) {
      const connection = this.tenantConnections.get(tenantId)!;
      if (connection.readyState === 1) {
        return connection;
      }
    }

    // Check if connection is being created
    if (this.connectionCache.has(tenantId)) {
      return this.connectionCache.get(tenantId)!;
    }

    // Create new connection
    const connectionPromise = this.createTenantConnection(tenantId);
    this.connectionCache.set(tenantId, connectionPromise);

    try {
      const connection = await connectionPromise;
      this.connectionCache.delete(tenantId);
      return connection;
    } catch (error) {
      this.connectionCache.delete(tenantId);
      throw error;
    }
  }

  /**
   * Create a new tenant database connection
   */
  private async createTenantConnection(tenantId: string): Promise<Connection> {
    try {
      const dbName = `${config.tenant.dbPrefix}${tenantId}`;
      const uri = `${config.mongodb.uri}${dbName}`;

      logger.info(`Creating connection for tenant: ${tenantId} (database: ${dbName})`);

      const connection = mongoose.createConnection(uri, {
        maxPoolSize: 10,
        minPoolSize: 2,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      // Wait for connection to be established
      await new Promise<void>((resolve, reject) => {
        connection.once('connected', () => {
          logger.info(`Tenant database connected: ${dbName}`);
          resolve();
        });

        connection.once('error', (err) => {
          logger.error(`Tenant database connection error: ${dbName}`, err);
          reject(err);
        });
      });

      // Store the connection
      this.tenantConnections.set(tenantId, connection);

      // Setup event handlers
      connection.on('disconnected', () => {
        logger.warn(`Tenant database disconnected: ${dbName}`);
        this.tenantConnections.delete(tenantId);
      });

      connection.on('error', (err) => {
        logger.error(`Tenant database error: ${dbName}`, err);
      });

      return connection;
    } catch (error) {
      logger.error(`Failed to create tenant connection: ${tenantId}`, error);
      throw error;
    }
  }

  /**
   * Close a specific tenant connection
   */
  public async closeTenantConnection(tenantId: string): Promise<void> {
    try {
      const connection = this.tenantConnections.get(tenantId);
      if (connection) {
        await connection.close();
        this.tenantConnections.delete(tenantId);
        logger.info(`Closed tenant connection: ${tenantId}`);
      }
    } catch (error) {
      logger.error(`Error closing tenant connection: ${tenantId}`, error);
      throw error;
    }
  }

  /**
   * Close all tenant connections
   */
  public async closeAllConnections(): Promise<void> {
    try {
      const closePromises = Array.from(this.tenantConnections.keys()).map((tenantId) =>
        this.closeTenantConnection(tenantId)
      );
      await Promise.all(closePromises);
      logger.info('All tenant connections closed');
    } catch (error) {
      logger.error('Error closing tenant connections:', error);
      throw error;
    }
  }

  /**
   * Get all active tenant connections
   */
  public getActiveTenants(): string[] {
    return Array.from(this.tenantConnections.keys());
  }

  /**
   * Get model for a specific tenant
   */
  public getTenantModel<T>(tenantId: string, modelName: string, schema: mongoose.Schema): mongoose.Model<T> {
    const connection = this.tenantConnections.get(tenantId);
    if (!connection) {
      throw new Error(`No connection found for tenant: ${tenantId}`);
    }
    return connection.model<T>(modelName, schema);
  }

  /**
   * Check if tenant database exists
   */
  public async tenantExists(tenantId: string): Promise<boolean> {
    try {
      const connection = await this.getTenantConnection(tenantId);
      const collections = await connection.db.listCollections().toArray();
      return collections.length > 0;
    } catch (error) {
      logger.error(`Error checking tenant existence: ${tenantId}`, error);
      return false;
    }
  }

  /**
   * Initialize tenant database with default collections/data
   */
  public async provisionTenant(tenantId: string): Promise<void> {
    try {
      logger.info(`Provisioning tenant database: ${tenantId}`);
      const connection = await this.getTenantConnection(tenantId);

      // You can add initial collections or seed data here
      // Example: Create default collections
      await connection.db.createCollection('users');
      await connection.db.createCollection('settings');

      logger.info(`Tenant provisioned successfully: ${tenantId}`);
    } catch (error) {
      logger.error(`Error provisioning tenant: ${tenantId}`, error);
      throw error;
    }
  }

  /**
   * Delete tenant database (use with caution!)
   */
  public async deleteTenantDatabase(tenantId: string): Promise<void> {
    try {
      logger.warn(`Deleting tenant database: ${tenantId}`);
      const connection = await this.getTenantConnection(tenantId);
      await connection.dropDatabase();
      await this.closeTenantConnection(tenantId);
      logger.info(`Tenant database deleted: ${tenantId}`);
    } catch (error) {
      logger.error(`Error deleting tenant database: ${tenantId}`, error);
      throw error;
    }
  }
}

export default TenantManager.getInstance();
