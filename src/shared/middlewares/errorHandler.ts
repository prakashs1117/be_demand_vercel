import { Request, Response, NextFunction } from 'express';
import { AppError } from '@shared/errors/AppError';
import logger from '@shared/utils/logger';
import { config } from '@config/environment';

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let isOperational = false;

  // Check if it's an operational error
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    isOperational = err.isOperational;
  }

  // Log error with enhanced context
  const requestId = (req as any).requestId || 'N/A';
  const endpoint = `${req.method} ${req.originalUrl}`;

  if (!isOperational || statusCode >= 500) {
    logger.error(`💥 Unhandled Error [${requestId}]`, {
      requestId,
      endpoint,
      method: req.method,
      path: req.path,
      url: req.originalUrl,
      statusCode,
      errorMessage: err.message,
      errorName: err.name,
      errorStack: err.stack,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: (req as any).user?.userId,
      tenantId: (req as any).tenantId,
      body: req.body,
      query: req.query,
      params: req.params,
    });
  } else {
    // Log operational errors with less detail
    logger.warn(`⚠️  Operational Error [${requestId}]`, {
      requestId,
      endpoint,
      statusCode,
      message,
      userId: (req as any).user?.userId,
    });
  }

  // MongoDB duplicate key error
  if ((err as any).code === 11000) {
    statusCode = 409;
    const field = Object.keys((err as any).keyPattern || {})[0];
    message = field ? `${field} already exists` : 'Duplicate key error';
  }

  // MongoDB validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Mongoose cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // Send response
  res.status(statusCode).json({
    success: false,
    message,
    ...(config.isDevelopment && {
      error: err.message,
      stack: err.stack,
    }),
  });
};

/**
 * Handle 404 errors
 */
export const notFoundHandler = (req: Request, res: Response) => {
  const requestId = (req as any).requestId || 'N/A';

  logger.warn(`🔍 Route Not Found [${requestId}]`, {
    requestId,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
  });

  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

/**
 * Async handler wrapper to catch errors in async route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
