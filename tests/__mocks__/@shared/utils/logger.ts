/**
 * Mock logger for testing
 * Prevents file system operations during tests
 */

const mockLogger = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
  http: jest.fn(),
};

export const logStream = {
  write: jest.fn(),
};

export default mockLogger;
