import jwt from 'jsonwebtoken';
import { config } from '@config/environment';
import { IJwtPayload, IAuthTokens } from '@shared/interfaces';
import { v4 as uuidv4 } from 'uuid';
import RefreshToken from '../models/RefreshToken';
import logger from '@shared/utils/logger';

/**
 * JWT Service
 * Handles generation, verification, and management of JSON Web Tokens for authentication.
 * Manages both access tokens (short-lived, JWT) and refresh tokens (long-lived, UUID in database).
 *
 * @class JWTService
 * @example
 * // Generate tokens for user
 * const tokens = await jwtService.generateTokens({
 *   userId: 'user123',
 *   email: 'user@example.com',
 *   role: 'user',
 *   tenantId: 'tenant123'
 * });
 */
class JWTService {
  /**
   * Generate JWT access token
   *
   * @param {IJwtPayload} payload - User data to encode in token
   * @returns {string} Signed JWT access token
   * @example
   * const token = jwtService.generateAccessToken({ userId: '123', email: 'user@example.com', role: 'user' });
   */
  public generateAccessToken(payload: IJwtPayload): string {
    return jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry,
      issuer: config.appName,
    });
  }

  /**
   * Generate refresh token
   */
  public generateRefreshToken(): string {
    return uuidv4();
  }

  /**
   * Generate both access and refresh tokens
   */
  public async generateTokens(payload: IJwtPayload): Promise<IAuthTokens> {
    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken();

    // Calculate refresh token expiry
    const expiresAt = this.calculateExpiry(config.jwt.refreshExpiry);

    // Store refresh token in database
    await RefreshToken.create({
      userId: payload.userId,
      tenantId: payload.tenantId,
      token: refreshToken,
      expiresAt,
      isRevoked: false,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Verify access token
   */
  public verifyAccessToken(token: string): IJwtPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.accessSecret, {
        issuer: config.appName,
      }) as IJwtPayload;
      return decoded;
    } catch (error) {
      logger.error('Access token verification failed:', error);
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Verify refresh token
   */
  public async verifyRefreshToken(token: string): Promise<IJwtPayload | null> {
    try {
      // Find refresh token in database
      const refreshToken = await RefreshToken.findOne({
        token,
        isRevoked: false,
        expiresAt: { $gt: new Date() },
      });

      if (!refreshToken) {
        logger.warn('Refresh token not found or expired');
        return null;
      }

      // Return the payload from the refresh token
      return {
        userId: refreshToken.userId,
        email: '', // Will be populated from user data
        role: '', // Will be populated from user data
        tenantId: refreshToken.tenantId,
      };
    } catch (error) {
      logger.error('Refresh token verification failed:', error);
      return null;
    }
  }

  /**
   * Revoke a refresh token
   */
  public async revokeRefreshToken(token: string): Promise<void> {
    try {
      await RefreshToken.updateOne({ token }, { $set: { isRevoked: true } });
    } catch (error) {
      logger.error('Failed to revoke refresh token:', error);
      throw error;
    }
  }

  /**
   * Revoke all refresh tokens for a user
   */
  public async revokeAllUserTokens(userId: string): Promise<void> {
    try {
      await RefreshToken.updateMany({ userId }, { $set: { isRevoked: true } });
      logger.info(`All tokens revoked for user: ${userId}`);
    } catch (error) {
      logger.error('Failed to revoke user tokens:', error);
      throw error;
    }
  }

  /**
   * Clean up expired tokens (can be run as a cron job)
   */
  public async cleanupExpiredTokens(): Promise<void> {
    try {
      const result = await RefreshToken.deleteMany({
        $or: [{ expiresAt: { $lt: new Date() } }, { isRevoked: true }],
      });
      logger.info(`Cleaned up ${result.deletedCount} expired/revoked tokens`);
    } catch (error) {
      logger.error('Failed to cleanup tokens:', error);
    }
  }

  /**
   * Calculate token expiry date
   */
  private calculateExpiry(expiryString: string): Date {
    const match = expiryString.match(/^(\d+)([smhd])$/);
    if (!match) {
      throw new Error('Invalid expiry format');
    }

    const value = parseInt(match[1]);
    const unit = match[2];

    const now = Date.now();
    let expiresAt: number;

    switch (unit) {
      case 's':
        expiresAt = now + value * 1000;
        break;
      case 'm':
        expiresAt = now + value * 60 * 1000;
        break;
      case 'h':
        expiresAt = now + value * 60 * 60 * 1000;
        break;
      case 'd':
        expiresAt = now + value * 24 * 60 * 60 * 1000;
        break;
      default:
        throw new Error('Invalid expiry unit');
    }

    return new Date(expiresAt);
  }
}

export default new JWTService();
