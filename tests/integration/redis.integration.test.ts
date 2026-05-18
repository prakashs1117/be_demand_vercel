/**
 * Integration Tests for Redis Manager
 * Tests Redis operations with real Redis (or ioredis-mock for CI/CD)
 *
 * To use real Redis Cloud:
 * Set environment variables:
 * - REDIS_INTEGRATION_HOST=redis-16480.c212.ap-south-1-1.ec2.cloud.redislabs.com
 * - REDIS_INTEGRATION_PORT=16480
 * - REDIS_INTEGRATION_PASSWORD=VMbfB2coc5gLab2legMqLvXbsactipSx
 */

import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';

describe('Redis Integration Tests', () => {
  let redis: Redis;
  const useRealRedis = process.env.USE_REAL_REDIS === 'true';

  beforeAll(async () => {
    if (useRealRedis) {
      // Use real Redis Cloud instance
      redis = new Redis({
        host: process.env.REDIS_INTEGRATION_HOST || 'redis-16480.c212.ap-south-1-1.ec2.cloud.redislabs.com',
        port: parseInt(process.env.REDIS_INTEGRATION_PORT || '16480'),
        username: 'default',
        password: process.env.REDIS_INTEGRATION_PASSWORD || 'VMbfB2coc5gLab2legMqLvXbsactipSx',
        retryStrategy: (times) => {
          if (times > 3) return null;
          return Math.min(times * 50, 2000);
        },
      });

      // Wait for connection
      await redis.ping();
      console.log('✓ Connected to Redis Cloud');
    } else {
      // Use ioredis-mock for fast, isolated tests
      redis = new RedisMock();
      console.log('✓ Using Redis Mock');
    }
  });

  afterEach(async () => {
    // Clear all test data
    await redis.flushdb();
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('Basic Operations', () => {
    it('should set and get a string value', async () => {
      await redis.set('foo', 'bar');
      const result = await redis.get('foo');

      expect(result).toBe('bar');
    });

    it('should return null for non-existent key', async () => {
      const result = await redis.get('nonexistent');

      expect(result).toBeNull();
    });

    it('should delete a key', async () => {
      await redis.set('deleteMe', 'value');
      await redis.del('deleteMe');
      const result = await redis.get('deleteMe');

      expect(result).toBeNull();
    });

    it('should check if key exists', async () => {
      await redis.set('existsKey', 'value');

      const exists = await redis.exists('existsKey');
      const notExists = await redis.exists('notExistsKey');

      expect(exists).toBe(1);
      expect(notExists).toBe(0);
    });
  });

  describe('Expiration', () => {
    it('should set key with expiration', async () => {
      await redis.setex('tempKey', 2, 'tempValue');
      const value = await redis.get('tempKey');

      expect(value).toBe('tempValue');

      const ttl = await redis.ttl('tempKey');
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(2);
    });

    it('should set expiration on existing key', async () => {
      await redis.set('key', 'value');
      await redis.expire('key', 10);

      const ttl = await redis.ttl('key');
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(10);
    });

    it('should return -1 for key without expiration', async () => {
      await redis.set('persistentKey', 'value');
      const ttl = await redis.ttl('persistentKey');

      expect(ttl).toBe(-1);
    });

    it('should return -2 for non-existent key', async () => {
      const ttl = await redis.ttl('nonExistentKey');

      expect(ttl).toBe(-2);
    });
  });

  describe('Increment Operations', () => {
    it('should increment a counter', async () => {
      const result1 = await redis.incr('counter');
      const result2 = await redis.incr('counter');
      const result3 = await redis.incr('counter');

      expect(result1).toBe(1);
      expect(result2).toBe(2);
      expect(result3).toBe(3);
    });

    it('should decrement a counter', async () => {
      await redis.set('counter', '10');

      const result1 = await redis.decr('counter');
      const result2 = await redis.decr('counter');

      expect(result1).toBe(9);
      expect(result2).toBe(8);
    });

    it('should increment by specific amount', async () => {
      await redis.set('score', '100');
      const result = await redis.incrby('score', 50);

      expect(result).toBe(150);
    });
  });

  describe('Hash Operations', () => {
    it('should set and get hash fields', async () => {
      await redis.hset('user:1', 'name', 'John Doe');
      await redis.hset('user:1', 'email', 'john@example.com');

      const name = await redis.hget('user:1', 'name');
      const email = await redis.hget('user:1', 'email');

      expect(name).toBe('John Doe');
      expect(email).toBe('john@example.com');
    });

    it('should get all hash fields', async () => {
      await redis.hset('user:2', 'name', 'Jane Smith');
      await redis.hset('user:2', 'age', '30');

      const user = await redis.hgetall('user:2');

      expect(user).toEqual({
        name: 'Jane Smith',
        age: '30',
      });
    });

    it('should check if hash field exists', async () => {
      await redis.hset('settings', 'theme', 'dark');

      const exists = await redis.hexists('settings', 'theme');
      const notExists = await redis.hexists('settings', 'language');

      expect(exists).toBe(1);
      expect(notExists).toBe(0);
    });

    it('should delete hash field', async () => {
      await redis.hset('config', 'key1', 'value1');
      await redis.hset('config', 'key2', 'value2');

      await redis.hdel('config', 'key1');

      const key1 = await redis.hget('config', 'key1');
      const key2 = await redis.hget('config', 'key2');

      expect(key1).toBeNull();
      expect(key2).toBe('value2');
    });
  });

  describe('List Operations', () => {
    it('should push and pop from list', async () => {
      await redis.rpush('queue', 'job1');
      await redis.rpush('queue', 'job2');
      await redis.rpush('queue', 'job3');

      const job1 = await redis.lpop('queue');
      const job2 = await redis.lpop('queue');

      expect(job1).toBe('job1');
      expect(job2).toBe('job2');
    });

    it('should get list length', async () => {
      await redis.rpush('tasks', 'task1', 'task2', 'task3');

      const length = await redis.llen('tasks');

      expect(length).toBe(3);
    });

    it('should get list range', async () => {
      await redis.rpush('items', 'item1', 'item2', 'item3', 'item4');

      const items = await redis.lrange('items', 0, 2);

      expect(items).toEqual(['item1', 'item2', 'item3']);
    });
  });

  describe('Set Operations', () => {
    it('should add and check members in set', async () => {
      await redis.sadd('tags', 'javascript', 'typescript', 'nodejs');

      const isMember = await redis.sismember('tags', 'typescript');
      const isNotMember = await redis.sismember('tags', 'python');

      expect(isMember).toBe(1);
      expect(isNotMember).toBe(0);
    });

    it('should get all set members', async () => {
      await redis.sadd('colors', 'red', 'blue', 'green');

      const members = await redis.smembers('colors');

      expect(members).toHaveLength(3);
      expect(members).toContain('red');
      expect(members).toContain('blue');
      expect(members).toContain('green');
    });

    it('should remove member from set', async () => {
      await redis.sadd('numbers', '1', '2', '3');
      await redis.srem('numbers', '2');

      const members = await redis.smembers('numbers');

      expect(members).toHaveLength(2);
      expect(members).toContain('1');
      expect(members).toContain('3');
    });
  });

  describe('Sorted Set Operations', () => {
    it('should add and get sorted set members', async () => {
      await redis.zadd('leaderboard', 100, 'player1');
      await redis.zadd('leaderboard', 200, 'player2');
      await redis.zadd('leaderboard', 150, 'player3');

      const top = await redis.zrange('leaderboard', 0, -1);

      expect(top).toEqual(['player1', 'player3', 'player2']);
    });

    it('should get score of member', async () => {
      await redis.zadd('scores', 95.5, 'student1');

      const score = await redis.zscore('scores', 'student1');

      expect(parseFloat(score!)).toBe(95.5);
    });

    it('should get rank of member', async () => {
      await redis.zadd('ranking', 10, 'user1');
      await redis.zadd('ranking', 20, 'user2');
      await redis.zadd('ranking', 15, 'user3');

      const rank = await redis.zrank('ranking', 'user3');

      expect(rank).toBe(1); // 0-indexed, so user3 is 2nd
    });
  });

  describe('Pub/Sub (if using real Redis)', () => {
    it('should publish and subscribe to channels', async () => {
      if (!useRealRedis) {
        console.log('⊘ Skipping pub/sub test (using mock)');
        return;
      }

      const subscriber = redis.duplicate();
      const messages: string[] = [];

      subscriber.on('message', (channel, message) => {
        messages.push(message);
      });

      await subscriber.subscribe('notifications');

      // Publish messages
      await redis.publish('notifications', 'Hello World');
      await redis.publish('notifications', 'Test Message');

      // Wait a bit for messages to arrive
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(messages).toContain('Hello World');
      expect(messages).toContain('Test Message');

      await subscriber.quit();
    });
  });

  describe('Connection and Health', () => {
    it('should respond to ping', async () => {
      const response = await redis.ping();

      expect(response).toBe('PONG');
    });

    it('should get server info', async () => {
      const info = await redis.info();

      expect(info).toBeDefined();
      expect(typeof info).toBe('string');
      expect(info.length).toBeGreaterThan(0);
    });
  });
});
