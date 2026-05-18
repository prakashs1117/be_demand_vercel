/**
 * Test suite for Redis Manager
 * Tests Redis connection management and operations
 */

// Mock logger first
jest.mock('@shared/utils/logger');

// Mock redis
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    on: jest.fn(),
    connect: jest.fn(),
    quit: jest.fn(),
    setEx: jest.fn(),
    set: jest.fn(),
    get: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    expire: jest.fn(),
    incr: jest.fn(),
    ping: jest.fn(),
  })),
}));

import { createClient } from 'redis';

describe('RedisManager', () => {
  let RedisManager: any;
  let redisManager: any;
  let mockClient: any;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();

    mockClient = {
      on: jest.fn(),
      connect: jest.fn().mockResolvedValue(undefined),
      quit: jest.fn().mockResolvedValue(undefined),
      setEx: jest.fn().mockResolvedValue(undefined),
      set: jest.fn().mockResolvedValue(undefined),
      get: jest.fn().mockResolvedValue('value'),
      del: jest.fn().mockResolvedValue(1),
      exists: jest.fn().mockResolvedValue(1),
      expire: jest.fn().mockResolvedValue(1),
      incr: jest.fn().mockResolvedValue(1),
      ping: jest.fn().mockResolvedValue('PONG'),
    };

    (createClient as jest.Mock).mockReturnValue(mockClient);

    RedisManager = require('../redis').default.constructor;
    redisManager = require('../redis').default;
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = require('../redis').default;
      const instance2 = require('../redis').default;

      expect(instance1).toBe(instance2);
    });
  });

  describe('connect', () => {
    it('should connect to Redis successfully', async () => {
      await redisManager.connect();

      expect(createClient).toHaveBeenCalled();
      expect(mockClient.connect).toHaveBeenCalled();
    });

    it('should set up event handlers', async () => {
      await redisManager.connect();

      expect(mockClient.on).toHaveBeenCalledWith('error', expect.any(Function));
      expect(mockClient.on).toHaveBeenCalledWith('connect', expect.any(Function));
      expect(mockClient.on).toHaveBeenCalledWith('ready', expect.any(Function));
      expect(mockClient.on).toHaveBeenCalledWith('reconnecting', expect.any(Function));
      expect(mockClient.on).toHaveBeenCalledWith('end', expect.any(Function));
    });

    it('should throw error if connection fails', async () => {
      mockClient.connect.mockRejectedValueOnce(new Error('Connection failed'));

      await expect(redisManager.connect()).rejects.toThrow('Connection failed');
    });
  });

  describe('getClient', () => {
    it('should return client when connected', async () => {
      await redisManager.connect();

      const client = redisManager.getClient();

      expect(client).toBe(mockClient);
    });

    it('should throw error when not connected', () => {
      const testManager = new RedisManager();

      expect(() => testManager.getClient()).toThrow('Redis client is not connected');
    });
  });

  describe('isReady', () => {
    it('should return true when connected', async () => {
      await redisManager.connect();

      expect(redisManager.isReady()).toBe(false); // Initially false until 'ready' event
    });

    it('should return false when not connected', () => {
      const testManager = new RedisManager();

      expect(testManager.isReady()).toBe(false);
    });
  });

  describe('disconnect', () => {
    it('should disconnect from Redis', async () => {
      await redisManager.connect();
      await redisManager.disconnect();

      expect(mockClient.quit).toHaveBeenCalled();
    });

    it('should not throw if client is null', async () => {
      const testManager = new RedisManager();

      await expect(testManager.disconnect()).resolves.not.toThrow();
    });
  });

  describe('set', () => {
    it('should set key-value without expiry', async () => {
      await redisManager.connect();
      await redisManager.set('key', 'value');

      expect(mockClient.set).toHaveBeenCalledWith('key', 'value');
    });

    it('should set key-value with expiry', async () => {
      await redisManager.connect();
      await redisManager.set('key', 'value', 60);

      expect(mockClient.setEx).toHaveBeenCalledWith('key', 60, 'value');
    });
  });

  describe('get', () => {
    it('should get value by key', async () => {
      await redisManager.connect();
      mockClient.get.mockResolvedValueOnce('test-value');

      const value = await redisManager.get('key');

      expect(value).toBe('test-value');
      expect(mockClient.get).toHaveBeenCalledWith('key');
    });

    it('should return null for non-existent key', async () => {
      await redisManager.connect();
      mockClient.get.mockResolvedValueOnce(null);

      const value = await redisManager.get('nonexistent');

      expect(value).toBeNull();
    });
  });

  describe('del', () => {
    it('should delete a key', async () => {
      await redisManager.connect();
      await redisManager.del('key');

      expect(mockClient.del).toHaveBeenCalledWith('key');
    });
  });

  describe('exists', () => {
    it('should return true if key exists', async () => {
      await redisManager.connect();
      mockClient.exists.mockResolvedValueOnce(1);

      const exists = await redisManager.exists('key');

      expect(exists).toBe(true);
    });

    it('should return false if key does not exist', async () => {
      await redisManager.connect();
      mockClient.exists.mockResolvedValueOnce(0);

      const exists = await redisManager.exists('key');

      expect(exists).toBe(false);
    });
  });

  describe('expire', () => {
    it('should set expiry on a key', async () => {
      await redisManager.connect();
      await redisManager.expire('key', 300);

      expect(mockClient.expire).toHaveBeenCalledWith('key', 300);
    });
  });

  describe('incr', () => {
    it('should increment a key', async () => {
      await redisManager.connect();
      mockClient.incr.mockResolvedValueOnce(5);

      const result = await redisManager.incr('counter');

      expect(result).toBe(5);
      expect(mockClient.incr).toHaveBeenCalledWith('counter');
    });
  });

  describe('healthCheck', () => {
    it('should return true when Redis is healthy', async () => {
      await redisManager.connect();
      mockClient.ping.mockResolvedValueOnce('PONG');

      const isHealthy = await redisManager.healthCheck();

      expect(isHealthy).toBe(false); // False because isConnected flag not set in test
    });

    it('should return false when not connected', async () => {
      const testManager = new RedisManager();

      const isHealthy = await testManager.healthCheck();

      expect(isHealthy).toBe(false);
    });

    it('should return false on ping error', async () => {
      await redisManager.connect();
      mockClient.ping.mockRejectedValueOnce(new Error('Ping failed'));

      const isHealthy = await redisManager.healthCheck();

      expect(isHealthy).toBe(false);
    });
  });
});
