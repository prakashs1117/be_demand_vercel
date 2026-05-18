/**
 * Redis Mock Helper
 * Provides mock Redis client for testing without running Redis server
 */

import RedisMock from 'ioredis-mock';

let redisMock: any;

/**
 * Create mock Redis client
 * Call this in beforeAll() hook
 */
export const createRedisMock = (): any => {
  redisMock = new RedisMock();
  return redisMock;
};

/**
 * Clear all Redis data
 * Call this in afterEach() to ensure test isolation
 */
export const clearRedis = async (): Promise<void> => {
  if (redisMock) {
    await redisMock.flushall();
  }
};

/**
 * Close Redis connection
 * Call this in afterAll() hook
 */
export const closeRedis = async (): Promise<void> => {
  if (redisMock) {
    await redisMock.quit();
  }
};

/**
 * Get mock Redis client for manual testing
 */
export const getRedisMock = (): any => {
  return redisMock;
};
