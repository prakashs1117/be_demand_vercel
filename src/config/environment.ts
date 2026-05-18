import dotenv from 'dotenv';
import path from 'path';
import Joi from 'joi';

// Load environment variables based on NODE_ENV
// Priority: .env.{NODE_ENV} > .env
// Maps: dev→.env.dev, qa→.env.qa, prod→.env.prod
// Also supports: development→.env.dev, production→.env.prod
const envMapping: Record<string, string> = {
  'dev': '.env.dev',
  'qa': '.env.qa',
  'prod': '.env.prod',
  'development': '.env.dev',
  'production': '.env.prod',
  'test': '.env.test'
};

const nodeEnv = process.env.NODE_ENV || 'dev';
const envFile = envMapping[nodeEnv] || '.env.dev';

// Try to load environment-specific file first, fallback to .env
const envPath = path.resolve(process.cwd(), envFile);
const result = dotenv.config({ path: envPath });

// If environment-specific file doesn't exist, try loading .env
if (result.error) {
  dotenv.config();
}

// Define validation schema for environment variables
const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('dev', 'qa', 'prod', 'development', 'production', 'test').default('dev'),
  PORT: Joi.number().default(4000),
  APP_NAME: Joi.string().default('Enterprise Express API'),
  API_VERSION: Joi.string().default('v1'),

  // MongoDB
  MONGODB_URI: Joi.string().required(),
  MONGODB_PASSWORD: Joi.string().required(),
  MONGODB_DEFAULT_DB: Joi.string().default('enterprise_api_master'),

  // JWT
  JWT_ACCESS_SECRET: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_ACCESS_EXPIRY: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRY: Joi.string().default('7d'),

  // Cookie
  COOKIE_SECRET: Joi.string().required(),
  COOKIE_DOMAIN: Joi.string().default('localhost'),
  COOKIE_SECURE: Joi.boolean().default(false),
  COOKIE_SAME_SITE: Joi.string().valid('strict', 'lax', 'none').default('lax'),

  // Redis (Optional)
  REDIS_HOST: Joi.string().optional().default('localhost'),
  REDIS_PORT: Joi.number().optional().default(6379),
  REDIS_USERNAME: Joi.string().allow('').optional().default(''),
  REDIS_PASSWORD: Joi.string().allow('').optional().default(''),
  REDIS_DB: Joi.number().optional().default(0),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: Joi.number().default(900000),
  RATE_LIMIT_MAX_REQUESTS: Joi.number().default(100),

  // Email
  EMAIL_ENABLED: Joi.boolean().default(true),
  EMAIL_PROVIDER: Joi.string().valid('smtp', 'aws', 'sendgrid', 'mock').default('smtp'),
  EMAIL_SERVICE: Joi.string().default('gmail'),
  EMAIL_HOST: Joi.string().required(),
  EMAIL_PORT: Joi.number().default(587),
  EMAIL_SECURE: Joi.boolean().default(false),
  EMAIL_USER: Joi.string().required(),
  EMAIL_PASSWORD: Joi.string().required(),
  EMAIL_FROM: Joi.string().email().required(),

  // Email Provider Optional Config (for future providers like AWS SES)
  AWS_SES_REGION: Joi.string().optional().default('us-east-1'),
  AWS_SES_ACCESS_KEY: Joi.string().optional(),
  AWS_SES_SECRET_KEY: Joi.string().optional(),

  // SendGrid Config (for future integration)
  SENDGRID_API_KEY: Joi.string().optional(),

  // AWS S3
  AWS_ACCESS_KEY_ID: Joi.string().when('USE_S3', { is: true, then: Joi.required() }),
  AWS_SECRET_ACCESS_KEY: Joi.string().when('USE_S3', { is: true, then: Joi.required() }),
  AWS_REGION: Joi.string().default('us-east-1'),
  AWS_S3_BUCKET: Joi.string().when('USE_S3', { is: true, then: Joi.required() }),
  USE_S3: Joi.boolean().default(false),

  // Local Upload
  UPLOAD_DIR: Joi.string().default('./uploads'),
  MAX_FILE_SIZE: Joi.number().default(10485760),

  // Logging
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'http', 'debug')
    .default('info'),
  LOG_DIR: Joi.string().default('./logs'),

  // CORS
  CORS_ORIGIN: Joi.string().required(),
  CORS_CREDENTIALS: Joi.boolean().default(true),

  // Security
  BCRYPT_ROUNDS: Joi.number().default(12),
  MAX_LOGIN_ATTEMPTS: Joi.number().default(5),
  LOCK_TIME: Joi.number().default(3600000),

  // Pagination
  DEFAULT_PAGE_SIZE: Joi.number().default(20),
  MAX_PAGE_SIZE: Joi.number().default(100),

  // Tenant
  TENANT_DB_PREFIX: Joi.string().default('tenant_'),
  ENABLE_TENANT_AUTO_PROVISIONING: Joi.boolean().default(true),

  // Health Check
  HEALTH_CHECK_ENABLED: Joi.boolean().default(true),
  METRICS_ENABLED: Joi.boolean().default(true),
}).unknown();

// Validate environment variables
const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

// Build MongoDB URI with password
const buildMongoDBUri = (): string => {
  const uri = envVars.MONGODB_URI;
  const password = envVars.MONGODB_PASSWORD;

  // Replace <db_password> placeholder with actual password
  return uri.replace('<db_password>', encodeURIComponent(password));
};

// Export configuration object
export const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  appName: envVars.APP_NAME,
  apiVersion: envVars.API_VERSION,

  mongodb: {
    uri: buildMongoDBUri(),
    defaultDb: envVars.MONGODB_DEFAULT_DB,
  },

  jwt: {
    accessSecret: envVars.JWT_ACCESS_SECRET,
    refreshSecret: envVars.JWT_REFRESH_SECRET,
    accessExpiry: envVars.JWT_ACCESS_EXPIRY,
    refreshExpiry: envVars.JWT_REFRESH_EXPIRY,
  },

  cookie: {
    secret: envVars.COOKIE_SECRET,
    domain: envVars.COOKIE_DOMAIN,
    secure: envVars.COOKIE_SECURE,
    sameSite: envVars.COOKIE_SAME_SITE as 'strict' | 'lax' | 'none',
  },

  redis: {
    host: envVars.REDIS_HOST,
    port: envVars.REDIS_PORT,
    username: envVars.REDIS_USERNAME,
    password: envVars.REDIS_PASSWORD,
    db: envVars.REDIS_DB,
  },

  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    maxRequests: envVars.RATE_LIMIT_MAX_REQUESTS,
  },

  email: {
    enabled: envVars.EMAIL_ENABLED,
    provider: envVars.EMAIL_PROVIDER,
    service: envVars.EMAIL_SERVICE,
    host: envVars.EMAIL_HOST,
    port: envVars.EMAIL_PORT,
    secure: envVars.EMAIL_SECURE,
    auth: {
      user: envVars.EMAIL_USER,
      pass: envVars.EMAIL_PASSWORD,
    },
    from: envVars.EMAIL_FROM,
  },

  aws: {
    accessKeyId: envVars.AWS_ACCESS_KEY_ID,
    secretAccessKey: envVars.AWS_SECRET_ACCESS_KEY,
    region: envVars.AWS_REGION,
    s3Bucket: envVars.AWS_S3_BUCKET,
  },

  upload: {
    useS3: envVars.USE_S3,
    dir: path.resolve(envVars.UPLOAD_DIR),
    maxFileSize: envVars.MAX_FILE_SIZE,
  },

  logging: {
    level: envVars.LOG_LEVEL,
    dir: path.resolve(envVars.LOG_DIR),
  },

  cors: {
    origin: envVars.CORS_ORIGIN.split(',').map((origin: string) => origin.trim()),
    credentials: envVars.CORS_CREDENTIALS,
  },

  security: {
    bcryptRounds: envVars.BCRYPT_ROUNDS,
    maxLoginAttempts: envVars.MAX_LOGIN_ATTEMPTS,
    lockTime: envVars.LOCK_TIME,
  },

  pagination: {
    defaultPageSize: envVars.DEFAULT_PAGE_SIZE,
    maxPageSize: envVars.MAX_PAGE_SIZE,
  },

  tenant: {
    dbPrefix: envVars.TENANT_DB_PREFIX,
    enableAutoProvisioning: envVars.ENABLE_TENANT_AUTO_PROVISIONING,
  },

  healthCheck: {
    enabled: envVars.HEALTH_CHECK_ENABLED,
    metricsEnabled: envVars.METRICS_ENABLED,
  },

  isDevelopment: envVars.NODE_ENV === 'development' || envVars.NODE_ENV === 'dev',
  isProduction: envVars.NODE_ENV === 'production' || envVars.NODE_ENV === 'prod',
  isTest: envVars.NODE_ENV === 'test',
} as const;
