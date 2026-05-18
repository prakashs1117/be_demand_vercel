/**
 * Mock implementations for Express request/response objects
 * Reusable across all controller and middleware tests
 */

import { Request, Response, NextFunction } from 'express';

export const createMockRequest = (overrides: Partial<Request> = {}): Partial<Request> => ({
  body: {},
  params: {},
  query: {},
  headers: {},
  cookies: {},
  method: 'GET',
  url: '/test',
  originalUrl: '/test',
  ip: '127.0.0.1',
  ...overrides,
});

export const createMockResponse = (): Partial<Response> => {
  const res: Partial<Response> = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
    setHeader: jest.fn().mockReturnThis(),
  };
  return res;
};

export const createMockNext = (): NextFunction => jest.fn();
