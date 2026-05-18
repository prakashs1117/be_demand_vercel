/**
 * Mock implementations for Mongoose models
 * Reusable across all test files
 */

export const createMockModel = () => ({
  findOne: jest.fn(),
  findById: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
  findOneAndUpdate: jest.fn(),
  deleteMany: jest.fn(),
  updateMany: jest.fn(),
  updateOne: jest.fn(),
  countDocuments: jest.fn(),
  aggregate: jest.fn(),
  save: jest.fn(),
  select: jest.fn().mockReturnThis(),
});

export const createMockUser = (overrides = {}) => ({
  id: 'user123',
  _id: 'user123',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  role: 'user',
  isActive: true,
  isEmailVerified: false,
  loginAttempts: 0,
  refreshTokens: [],
  tenantId: undefined,
  createdAt: new Date(),
  updatedAt: new Date(),
  comparePassword: jest.fn().mockResolvedValue(true),
  isLocked: jest.fn().mockReturnValue(false),
  save: jest.fn().mockResolvedValue(true),
  ...overrides,
});

export const createMockTenant = (overrides = {}) => ({
  id: 'tenant123',
  _id: 'tenant123',
  name: 'Test Tenant',
  slug: 'test-tenant',
  plan: 'basic',
  status: 'active',
  adminEmail: 'admin@test.com',
  isActive: true,
  settings: {
    maxUsers: 10,
    features: [],
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  save: jest.fn().mockResolvedValue(true),
  ...overrides,
});

export const createMockRefreshToken = (overrides = {}) => ({
  id: 'token123',
  _id: 'token123',
  userId: 'user123',
  token: 'refresh-token-uuid',
  isRevoked: false,
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  createdAt: new Date(),
  ...overrides,
});
