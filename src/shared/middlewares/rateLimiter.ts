import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redisManager from '@config/redis';
import { config } from '@config/environment';
import logger from '@shared/utils/logger';

/**
 * Create rate limiter with Redis store
 */
const createRateLimiter = (options: {
  windowMs?: number;
  max?: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
}) => {
  try {
    // Check if Redis is available
    if (redisManager.isReady()) {
      return rateLimit({
        windowMs: options.windowMs || config.rateLimit.windowMs,
        max: options.max || config.rateLimit.maxRequests,
        message: options.message || 'Too many requests, please try again later',
        standardHeaders: true,
        legacyHeaders: false,
        skipSuccessfulRequests: options.skipSuccessfulRequests || false,
        store: new RedisStore({
          // @ts-ignore - RedisStore types compatibility
          client: redisManager.getClient(),
          prefix: 'rl:',
        }),
        handler: (req, res) => {
          logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
          res.status(429).json({
            success: false,
            message: options.message || 'Too many requests, please try again later',
          });
        },
      });
    }
  } catch (error) {
    logger.warn('Redis not available for rate limiting, using memory store');
  }

  // Fallback to memory store if Redis is not available
  return rateLimit({
    windowMs: options.windowMs || config.rateLimit.windowMs,
    max: options.max || config.rateLimit.maxRequests,
    message: options.message || 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
    handler: (req, res) => {
      logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
      res.status(429).json({
        success: false,
        message: options.message || 'Too many requests, please try again later',
      });
    },
  });
};

/**
 * General API rate limiter
 * 100 requests per 15 minutes
 */
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later',
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 requests per 15 minutes
 */
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again after 15 minutes',
  skipSuccessfulRequests: true,
});

/**
 * Rate limiter for registration
 * 3 registrations per hour
 */
export const registerLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: 'Too many accounts created from this IP, please try again after an hour',
});

/**
 * Rate limiter for password reset
 * 3 requests per hour
 */
export const passwordResetLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: 'Too many password reset attempts, please try again after an hour',
});

/**
 * Rate limiter for file uploads
 * 20 uploads per hour
 */
export const uploadLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: 'Too many file uploads, please try again after an hour',
});
