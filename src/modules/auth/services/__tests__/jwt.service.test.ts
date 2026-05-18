/**
 * Test suite for JWT Service
 * Tests token generation, verification, and management
 */

// Mock dependencies first
jest.mock('@shared/utils/logger');
jest.mock('jsonwebtoken');
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mocked-uuid-token'),
}));
jest.mock('../../models/RefreshToken');

import jwt from 'jsonwebtoken';
import jwtService from '../jwt.service';
import RefreshToken from '../../models/RefreshToken';

describe('JWTService', () => {
  const mockPayload = {
    userId: 'user123',
    email: 'test@example.com',
    role: 'user',
    tenantId: 'tenant123',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      (jwt.sign as jest.Mock).mockReturnValue('access-token');

      const token = jwtService.generateAccessToken(mockPayload);

      expect(jwt.sign).toHaveBeenCalledWith(
        mockPayload,
        expect.any(String),
        expect.objectContaining({
          expiresIn: expect.any(String),
          issuer: expect.any(String),
        })
      );
      expect(token).toBe('access-token');
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a UUID refresh token', () => {
      const token = jwtService.generateRefreshToken();

      expect(token).toBe('mocked-uuid-token');
    });
  });

  describe('generateTokens', () => {
    it('should generate both access and refresh tokens', async () => {
      (jwt.sign as jest.Mock).mockReturnValue('access-token');
      (RefreshToken.create as jest.Mock).mockResolvedValue({});

      const tokens = await jwtService.generateTokens(mockPayload);

      expect(tokens).toEqual({
        accessToken: 'access-token',
        refreshToken: 'mocked-uuid-token',
      });
      expect(RefreshToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: mockPayload.userId,
          tenantId: mockPayload.tenantId,
          token: 'mocked-uuid-token',
          isRevoked: false,
        })
      );
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify and return decoded token', () => {
      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

      const result = jwtService.verifyAccessToken('valid-token');

      expect(jwt.verify).toHaveBeenCalled();
      expect(result).toEqual(mockPayload);
    });

    it('should throw error for invalid token', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      expect(() => jwtService.verifyAccessToken('invalid-token')).toThrow(
        'Invalid or expired token'
      );
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', async () => {
      const mockRefreshToken = {
        userId: 'user123',
        tenantId: 'tenant123',
        token: 'refresh-token',
        isRevoked: false,
        expiresAt: new Date(Date.now() + 1000000),
      };

      (RefreshToken.findOne as jest.Mock).mockResolvedValue(mockRefreshToken);

      const result = await jwtService.verifyRefreshToken('refresh-token');

      expect(result).toEqual({
        userId: 'user123',
        email: '',
        role: '',
        tenantId: 'tenant123',
      });
    });

    it('should return null for invalid refresh token', async () => {
      (RefreshToken.findOne as jest.Mock).mockResolvedValue(null);

      const result = await jwtService.verifyRefreshToken('invalid-token');

      expect(result).toBeNull();
    });

    it('should handle verification errors', async () => {
      (RefreshToken.findOne as jest.Mock).mockRejectedValue(new Error('DB error'));

      const result = await jwtService.verifyRefreshToken('token');

      expect(result).toBeNull();
    });
  });

  describe('revokeRefreshToken', () => {
    it('should revoke a refresh token', async () => {
      (RefreshToken.updateOne as jest.Mock).mockResolvedValue({ modifiedCount: 1 });

      await jwtService.revokeRefreshToken('token');

      expect(RefreshToken.updateOne).toHaveBeenCalledWith(
        { token: 'token' },
        { $set: { isRevoked: true } }
      );
    });

    it('should throw error on revocation failure', async () => {
      (RefreshToken.updateOne as jest.Mock).mockRejectedValue(new Error('DB error'));

      await expect(jwtService.revokeRefreshToken('token')).rejects.toThrow('DB error');
    });
  });

  describe('revokeAllUserTokens', () => {
    it('should revoke all tokens for a user', async () => {
      (RefreshToken.updateMany as jest.Mock).mockResolvedValue({ modifiedCount: 3 });

      await jwtService.revokeAllUserTokens('user123');

      expect(RefreshToken.updateMany).toHaveBeenCalledWith(
        { userId: 'user123' },
        { $set: { isRevoked: true } }
      );
    });

    it('should throw error on failure', async () => {
      (RefreshToken.updateMany as jest.Mock).mockRejectedValue(new Error('DB error'));

      await expect(jwtService.revokeAllUserTokens('user123')).rejects.toThrow('DB error');
    });
  });

  describe('cleanupExpiredTokens', () => {
    it('should delete expired and revoked tokens', async () => {
      (RefreshToken.deleteMany as jest.Mock).mockResolvedValue({ deletedCount: 5 });

      await jwtService.cleanupExpiredTokens();

      expect(RefreshToken.deleteMany).toHaveBeenCalledWith(
        expect.objectContaining({
          $or: expect.any(Array),
        })
      );
    });

    it('should handle cleanup errors gracefully', async () => {
      (RefreshToken.deleteMany as jest.Mock).mockRejectedValue(new Error('DB error'));

      await expect(jwtService.cleanupExpiredTokens()).resolves.not.toThrow();
    });
  });

  describe('calculateExpiry', () => {
    it('should calculate expiry for seconds', () => {
      // @ts-ignore - accessing private method for testing
      const expiry = jwtService.calculateExpiry('30s');

      expect(expiry).toBeInstanceOf(Date);
      expect(expiry.getTime()).toBeGreaterThan(Date.now());
    });

    it('should calculate expiry for minutes', () => {
      // @ts-ignore
      const expiry = jwtService.calculateExpiry('15m');

      expect(expiry).toBeInstanceOf(Date);
    });

    it('should calculate expiry for hours', () => {
      // @ts-ignore
      const expiry = jwtService.calculateExpiry('2h');

      expect(expiry).toBeInstanceOf(Date);
    });

    it('should calculate expiry for days', () => {
      // @ts-ignore
      const expiry = jwtService.calculateExpiry('7d');

      expect(expiry).toBeInstanceOf(Date);
    });

    it('should throw error for invalid format', () => {
      expect(() => {
        // @ts-ignore
        jwtService.calculateExpiry('invalid');
      }).toThrow('Invalid expiry format');
    });

    it('should throw error for invalid unit', () => {
      expect(() => {
        // @ts-ignore
        jwtService.calculateExpiry('10x');
      }).toThrow('Invalid expiry format');
    });
  });
});
