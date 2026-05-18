/**
 * Test suite for Database Manager
 * Tests MongoDB connection management and health checks
 */

// Mock logger first
jest.mock('@shared/utils/logger');

// Mock mongoose
jest.mock('mongoose', () => ({
  connect: jest.fn(),
  connection: {
    on: jest.fn(),
    readyState: 1,
    close: jest.fn(),
  },
}));

import mongoose from 'mongoose';

describe('DatabaseManager', () => {
  let DatabaseManager: any;
  let databaseManager: any;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();

    // Re-import DatabaseManager for each test
    DatabaseManager = require('../database').default.constructor;
    databaseManager = require('../database').default;
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = require('../database').default;
      const instance2 = require('../database').default;

      expect(instance1).toBe(instance2);
    });
  });

  describe('connectMaster', () => {
    it('should connect to master database successfully', async () => {
      (mongoose.connect as jest.Mock).mockResolvedValueOnce(undefined);

      await databaseManager.connectMaster();

      expect(mongoose.connect).toHaveBeenCalled();
    });

    it('should set up connection event handlers', async () => {
      (mongoose.connect as jest.Mock).mockResolvedValueOnce(undefined);

      await databaseManager.connectMaster();

      expect(mongoose.connection.on).toHaveBeenCalledWith('connected', expect.any(Function));
      expect(mongoose.connection.on).toHaveBeenCalledWith('error', expect.any(Function));
      expect(mongoose.connection.on).toHaveBeenCalledWith('disconnected', expect.any(Function));
    });

    it('should throw error if connection fails', async () => {
      const error = new Error('Connection failed');
      (mongoose.connect as jest.Mock).mockRejectedValueOnce(error);

      await expect(databaseManager.connectMaster()).rejects.toThrow('Connection failed');
    });
  });

  describe('getMasterConnection', () => {
    it('should return master connection when connected', () => {
      const connection = databaseManager.getMasterConnection();

      expect(connection).toBe(mongoose.connection);
    });
  });

  describe('disconnect', () => {
    it('should close master connection', async () => {
      (mongoose.connection.close as jest.Mock).mockResolvedValueOnce(undefined);

      await databaseManager.disconnect();

      expect(mongoose.connection.close).toHaveBeenCalled();
    });

    it('should handle disconnect errors', async () => {
      const error = new Error('Disconnect failed');
      (mongoose.connection.close as jest.Mock).mockRejectedValueOnce(error);

      await expect(databaseManager.disconnect()).rejects.toThrow('Disconnect failed');
    });
  });

  describe('checkHealth', () => {
    it('should return true when database is connected', async () => {
      (mongoose.connection as any).readyState = 1;

      const isHealthy = await databaseManager.checkHealth();

      expect(isHealthy).toBe(true);
    });

    it('should return false when database is not connected', async () => {
      (mongoose.connection as any).readyState = 0;

      const isHealthy = await databaseManager.checkHealth();

      expect(isHealthy).toBe(false);
    });

    it('should return false when connection is null', async () => {
      const testManager = new DatabaseManager();

      const isHealthy = await testManager.checkHealth();

      expect(isHealthy).toBe(false);
    });

    it('should handle health check errors', async () => {
      Object.defineProperty(mongoose.connection, 'readyState', {
        get: () => {
          throw new Error('Health check failed');
        },
        configurable: true,
      });

      const isHealthy = await databaseManager.checkHealth();

      expect(isHealthy).toBe(false);
    });
  });
});
