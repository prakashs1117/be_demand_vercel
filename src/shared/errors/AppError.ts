/**
 * Base custom error class for application errors
 * Extends the native Error class with additional properties for HTTP status codes
 * and operational error flagging
 *
 * @class AppError
 * @extends {Error}
 * @example
 * throw new AppError('Something went wrong', 500, true);
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  /**
   * Creates an instance of AppError
   *
   * @param {string} message - Error message to display
   * @param {number} [statusCode=500] - HTTP status code for the error
   * @param {boolean} [isOperational=true] - Whether this is an operational error (expected) or programming error
   */
  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * HTTP 400 Bad Request Error
 * Used when the client sends invalid or malformed data
 *
 * @class BadRequestError
 * @extends {AppError}
 * @example
 * throw new BadRequestError('Invalid email format');
 */
export class BadRequestError extends AppError {
  constructor(message: string = 'Bad Request') {
    super(message, 400);
  }
}

/**
 * HTTP 401 Unauthorized Error
 * Used when authentication is required but has failed or not been provided
 *
 * @class UnauthorizedError
 * @extends {AppError}
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

/**
 * HTTP 403 Forbidden Error
 * Used when the user is authenticated but doesn't have permission to access the resource
 *
 * @class ForbiddenError
 * @extends {AppError}
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403);
  }
}

/**
 * HTTP 404 Not Found Error
 * Used when the requested resource doesn't exist
 *
 * @class NotFoundError
 * @extends {AppError}
 */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

/**
 * HTTP 409 Conflict Error
 * Used when the request conflicts with the current state (e.g., duplicate email)
 *
 * @class ConflictError
 * @extends {AppError}
 */
export class ConflictError extends AppError {
  constructor(message: string = 'Conflict') {
    super(message, 409);
  }
}

/**
 * HTTP 422 Validation Error
 * Used when request data fails validation rules
 *
 * @class ValidationError
 * @extends {AppError}
 */
export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed') {
    super(message, 422);
  }
}

/**
 * HTTP 429 Too Many Requests Error
 * Used when rate limiting threshold is exceeded
 *
 * @class TooManyRequestsError
 * @extends {AppError}
 */
export class TooManyRequestsError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
  }
}

/**
 * HTTP 500 Internal Server Error
 * Used for unexpected server errors
 *
 * @class InternalServerError
 * @extends {AppError}
 */
export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 500);
  }
}
