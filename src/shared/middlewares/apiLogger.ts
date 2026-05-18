import { Request, Response, NextFunction } from 'express';
import logger from '@shared/utils/logger';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type to include requestId
declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      startTime?: number;
    }
  }
}

/**
 * Sanitize sensitive data from request body
 */
const sanitizeBody = (body: any): any => {
  if (!body || typeof body !== 'object') return body;

  const sanitized = { ...body };
  const sensitiveFields = ['password', 'confirmPassword', 'token', 'refreshToken', 'accessToken'];

  sensitiveFields.forEach((field) => {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  });

  return sanitized;
};

/**
 * Enhanced API Logger Middleware
 * Logs every request with unique ID, method, path, body
 * Logs every response with status code and duration
 */
export const apiLogger = (req: Request, res: Response, next: NextFunction) => {
  // Generate unique request ID
  req.requestId = uuidv4();
  req.startTime = Date.now();

  // Log incoming request
  logger.info(`🚀 Incoming Request [${req.requestId}]`, {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    fullUrl: req.originalUrl,
    query: req.query,
    body: sanitizeBody(req.body),
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Capture original res.json to log responses
  const originalJson = res.json.bind(res);
  res.json = function (body: any) {
    const duration = Date.now() - (req.startTime || 0);
    const statusCode = res.statusCode;

    // Log response
    if (statusCode >= 200 && statusCode < 300) {
      logger.info(`✅ Response [${req.requestId}]`, {
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        statusCode,
        duration: `${duration}ms`,
        success: body?.success !== false,
      });
    } else if (statusCode >= 400) {
      logger.error(`❌ Error Response [${req.requestId}]`, {
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        statusCode,
        duration: `${duration}ms`,
        error: body?.message || 'Unknown error',
        errorDetails: body?.error,
      });
    }

    return originalJson(body);
  };

  // Capture response finish event
  res.on('finish', () => {
    const duration = Date.now() - (req.startTime || 0);
    const statusCode = res.statusCode;

    // Only log if json wasn't called (for non-JSON responses)
    if (!res.headersSent || res.getHeader('content-type')?.toString().includes('json')) {
      return;
    }

    logger.info(`📤 Response Sent [${req.requestId}]`, {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
};

/**
 * Log Database Operations
 * Use this in services to log specific database operations
 */
export const logDbOperation = (
  requestId: string | undefined,
  operation: string,
  details: any
) => {
  logger.info(`📝 Database Operation [${requestId || 'N/A'}]`, {
    requestId,
    operation,
    ...details,
  });
};

/**
 * Log Service Operations
 * Use this in services to log business logic steps
 */
export const logServiceOperation = (
  requestId: string | undefined,
  service: string,
  operation: string,
  details?: any
) => {
  logger.info(`⚙️  Service Operation [${requestId || 'N/A'}]`, {
    requestId,
    service,
    operation,
    ...details,
  });
};

/**
 * Log Errors with Context
 * Use this to log errors with full context
 */
export const logError = (
  requestId: string | undefined,
  endpoint: string,
  error: Error | any,
  context?: any
) => {
  logger.error(`💥 Error Occurred [${requestId || 'N/A'}]`, {
    requestId,
    endpoint,
    errorMessage: error?.message || 'Unknown error',
    errorName: error?.name,
    errorStack: error?.stack,
    ...context,
  });
};
