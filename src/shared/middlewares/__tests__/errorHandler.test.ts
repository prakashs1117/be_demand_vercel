/**
 * Test suite for Error Handler Middleware
 * Tests error handling, logging, and response formatting
 */

// Mock logger first
jest.mock('@shared/utils/logger');

// Mock config
jest.mock('@config/environment', () => ({
  config: {
    isDevelopment: false,
    logging: { dir: './test-logs' },
  },
}));

import { Request, Response, NextFunction } from 'express';
import {
  errorHandler,
  notFoundHandler,
  asyncHandler,
} from '../errorHandler';
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
} from '@shared/errors/AppError';
import logger from '@shared/utils/logger';

describe('Error Handler Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      url: '/test',
      method: 'GET',
      ip: '127.0.0.1',
      originalUrl: '/test/route',
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();

    // Clear mock calls
    jest.clearAllMocks();
  });

  describe('errorHandler', () => {
    it('should handle AppError instances correctly', () => {
      const error = new BadRequestError('Invalid input');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid input',
      });
    });

    it('should handle generic Error instances', () => {
      const error = new Error('Generic error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal Server Error',
      });
    });

    it('should log non-operational errors', () => {
      const error = new Error('Unexpected error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle MongoDB duplicate key error (11000)', () => {
      const error: any = new Error('Duplicate key');
      error.code = 11000;
      error.keyPattern = { email: 1 };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'email already exists',
        })
      );
    });

    it('should handle MongoDB duplicate key error without keyPattern', () => {
      const error: any = new Error('Duplicate key');
      error.code = 11000;

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Duplicate key error',
        })
      );
    });

    it('should handle MongoDB ValidationError', () => {
      const error: any = new Error('Validation failed');
      error.name = 'ValidationError';

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should handle JWT JsonWebTokenError', () => {
      const error: any = new Error('Invalid token');
      error.name = 'JsonWebTokenError';

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Invalid token',
        })
      );
    });

    it('should handle JWT TokenExpiredError', () => {
      const error: any = new Error('Token expired');
      error.name = 'TokenExpiredError';

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Token expired',
        })
      );
    });

    it('should handle Mongoose CastError', () => {
      const error: any = new Error('Cast error');
      error.name = 'CastError';

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Invalid ID format',
        })
      );
    });

    it('should include error details in development mode', () => {
      // Mock isDevelopment to true
      jest.resetModules();
      jest.mock('@config/environment', () => ({
        config: {
          isDevelopment: true,
        },
      }));

      const error = new Error('Test error');
      const { errorHandler: devErrorHandler } = require('../errorHandler');

      devErrorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Test error',
          stack: expect.any(String),
        })
      );
    });

    it('should log errors with user context when available', () => {
      const error = new Error('User error');
      mockRequest.user = { userId: 'user123' } as any;

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Unhandled error:',
        expect.objectContaining({
          userId: 'user123',
        })
      );
    });

    it('should handle 500 errors and log them', () => {
      const error = new AppError('Server error', 500);

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });

  describe('notFoundHandler', () => {
    it('should return 404 with correct message', () => {
      notFoundHandler(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Route /test/route not found',
      });
    });

    it('should handle different route paths', () => {
      mockRequest.originalUrl = '/api/v1/users/123';

      notFoundHandler(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: 'Route /api/v1/users/123 not found',
      });
    });
  });

  describe('asyncHandler', () => {
    it('should handle successful async functions', async () => {
      const asyncFn = jest.fn().mockResolvedValue('success');
      const wrappedFn = asyncHandler(asyncFn);

      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(asyncFn).toHaveBeenCalledWith(mockRequest, mockResponse, mockNext);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should catch and pass errors to next middleware', async () => {
      const error = new Error('Async error');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const wrappedFn = asyncHandler(asyncFn);

      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should handle thrown errors in async functions', async () => {
      const error = new UnauthorizedError('Not authorized');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const wrappedFn = asyncHandler(asyncFn);

      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should work with async/await functions', async () => {
      const asyncFn = async (req: Request, res: Response) => {
        res.json({ success: true });
      };
      const wrappedFn = asyncHandler(asyncFn);

      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle promise rejections', async () => {
      const error = new BadRequestError('Bad input');
      const asyncFn = () => Promise.reject(error);
      const wrappedFn = asyncHandler(asyncFn);

      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});
