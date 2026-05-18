/**
 * Jest setup file
 * Runs before all tests
 */

import '@jest/globals';

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.MONGODB_URI = 'mongodb://localhost:27017/';
process.env.MONGODB_PASSWORD = 'test_password';
process.env.MONGODB_DEFAULT_DB = 'test_db';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-for-testing';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing';
process.env.JWT_ACCESS_EXPIRY = '15m';
process.env.JWT_REFRESH_EXPIRY = '7d';
process.env.COOKIE_SECRET = 'test-cookie-secret';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.EMAIL_HOST = 'smtp.test.com';
process.env.EMAIL_PORT = '587';
process.env.EMAIL_USER = 'test@test.com';
process.env.EMAIL_PASSWORD = 'test_password';
process.env.EMAIL_FROM = 'noreply@test.com';
process.env.CORS_ORIGIN = 'http://localhost:4000';
process.env.LOG_LEVEL = 'error'; // Reduce noise in tests
process.env.LOG_DIR = './test-logs';
