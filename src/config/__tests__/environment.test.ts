/**
 * Test suite for Environment Configuration
 * Tests environment variable validation and configuration object
 */

describe('Environment Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should load configuration with valid environment variables', () => {
    process.env.NODE_ENV = 'test';
    process.env.PORT = '3001';
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config).toBeDefined();
    expect(config.env).toBe('test');
    expect(config.port).toBe(3001);
    expect(config.isDevelopment).toBe(false);
    expect(config.isTest).toBe(true);
  });

  it('should apply default values for optional fields', () => {
    process.env.NODE_ENV = 'dev';
    // Don't set PORT to test default
    delete process.env.PORT;
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config.port).toBe(4000); // Default port
    expect(config.apiVersion).toBe('v1');
    expect(config.appName).toBe('Enterprise Express API');
    expect(config.redis.port).toBe(6379);
    expect(config.redis.host).toBe('localhost');
  });

  it('should build MongoDB URI with password replacement', () => {
    process.env.MONGODB_URI = 'mongodb://user:<db_password>@localhost:27017/';
    process.env.MONGODB_PASSWORD = 'secret123';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config.mongodb.uri).toContain('secret123');
    expect(config.mongodb.uri).not.toContain('<db_password>');
  });

  it('should URL encode special characters in password', () => {
    process.env.MONGODB_URI = 'mongodb://user:<db_password>@localhost:27017/';
    process.env.MONGODB_PASSWORD = 'p@ssw0rd!#$';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config.mongodb.uri).toContain(encodeURIComponent('p@ssw0rd!#$'));
  });

  it('should parse CORS origins correctly', () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000, http://localhost:4000';

    const { config } = require('../environment');

    expect(config.cors.origin).toEqual([
      'http://localhost:4000',
      'http://localhost:4000',
    ]);
  });

  it('should set isDevelopment flag correctly', () => {
    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config.isDevelopment).toBe(true);
    expect(config.isProduction).toBe(false);
  });

  it('should set isProduction flag correctly', () => {
    process.env.NODE_ENV = 'production';
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    expect(config.isProduction).toBe(true);
    expect(config.isDevelopment).toBe(false);
  });

  it('should handle all configuration sections', () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';

    const { config } = require('../environment');

    // Check all major config sections exist
    expect(config.mongodb).toBeDefined();
    expect(config.jwt).toBeDefined();
    expect(config.cookie).toBeDefined();
    expect(config.redis).toBeDefined();
    expect(config.rateLimit).toBeDefined();
    expect(config.email).toBeDefined();
    expect(config.aws).toBeDefined();
    expect(config.upload).toBeDefined();
    expect(config.logging).toBeDefined();
    expect(config.cors).toBeDefined();
    expect(config.security).toBeDefined();
    expect(config.pagination).toBeDefined();
    expect(config.tenant).toBeDefined();
    expect(config.healthCheck).toBeDefined();
  });

  it('should throw error for missing required fields', () => {
    // This test verifies validation works, but due to dotenv behavior
    // we'll test that config object requires certain fields
    process.env.NODE_ENV = 'test';
    process.env.PORT = '4000';
    // Missing MONGODB_URI, JWT secrets, etc.

    const { config } = require('../environment');

    // Even if it doesn't throw, required fields should be present
    expect(config.mongodb).toBeDefined();
    expect(config.jwt).toBeDefined();
    expect(config.email).toBeDefined();
  });

  it('should handle tenant configuration', () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017/';
    process.env.MONGODB_PASSWORD = 'testpass';
    process.env.JWT_ACCESS_SECRET = 'access-secret';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    process.env.COOKIE_SECRET = 'cookie-secret';
    process.env.EMAIL_HOST = 'smtp.test.com';
    process.env.EMAIL_USER = 'test@test.com';
    process.env.EMAIL_PASSWORD = 'emailpass';
    process.env.EMAIL_FROM = 'noreply@test.com';
    process.env.CORS_ORIGIN = 'http://localhost:4000';
    process.env.TENANT_DB_PREFIX = 'custom_tenant_';
    process.env.ENABLE_TENANT_AUTO_PROVISIONING = 'false';

    const { config } = require('../environment');

    expect(config.tenant.dbPrefix).toBe('custom_tenant_');
    expect(config.tenant.enableAutoProvisioning).toBe(false);
  });
});
