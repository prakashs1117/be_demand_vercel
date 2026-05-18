import User from '@modules/users/models/User';
import { ConflictError, UnauthorizedError, BadRequestError } from '@shared/errors/AppError';
import jwtService from './jwt.service';
import { IAuthTokens } from '@shared/interfaces';
import emailService from '@shared/utils/email.service';
import profileService from '@modules/profiles/services/profile.service';
import crypto from 'crypto';
import logger from '@shared/utils/logger';

class AuthService {
  /**
   * Register new user
   */
  public async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<{ user: any; tokens: IAuthTokens }> {
    // Check if user already exists
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Derive role from email domain — no tenantId accepted from frontend
    const isMerckEmail = data.email.toLowerCase().endsWith('@merckgroup.com');
    const role = isMerckEmail ? 'employee' : 'viewer';

    // Create user
    const user = await User.create({
      email: data.email.toLowerCase(),
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role,
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();

    // Send verification email
    try {
      await emailService.sendVerificationEmail(
        user.email,
        user.firstName,
        verificationToken
      );
    } catch (error) {
      logger.error('Failed to send verification email:', error);
      // Don't throw error, user is created successfully
    }

    // Generate tokens
    const tokens = await jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });

    // Auto-create user profile
    try {
      await profileService.getOrCreateProfile(user.id);
      logger.info(`Profile created for user: ${user.email}`);
    } catch (error) {
      logger.error('Failed to create profile during registration:', error);
      // Don't throw error, user registration is successful
    }

    logger.info(`User registered successfully: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        isEmailVerified: user.isEmailVerified,
      },
      tokens,
    };
  }

  /**
   * Login user
   */
  public async login(
    email: string,
    password: string
  ): Promise<{ user: any; tokens: IAuthTokens }> {
    logger.info(`📝 [AuthService] Querying database for user: ${email}`);

    // Find user with password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      logger.warn(`⚠️  [AuthService] User not found: ${email}`);
      throw new UnauthorizedError('Invalid email or password');
    }

    logger.info(`📝 [AuthService] User found, checking account status: ${email}`);

    // Check if account is locked
    if (user.isLocked()) {
      logger.warn(`⚠️  [AuthService] Account locked: ${email}`);
      throw new UnauthorizedError('Account is temporarily locked due to multiple failed login attempts');
    }

    logger.info(`📝 [AuthService] Verifying password for: ${email}`);

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      logger.warn(`⚠️  [AuthService] Invalid password attempt: ${email}`);
      // Increment login attempts
      await (user as any).incLoginAttempts();
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      logger.warn(`⚠️  [AuthService] Account deactivated: ${email}`);
      throw new UnauthorizedError('Account is deactivated');
    }

    logger.info(`📝 [AuthService] Password verified, resetting login attempts: ${email}`);

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await (user as any).resetLoginAttempts();
    }

    logger.info(`📝 [AuthService] Updating last login time: ${email}`);

    // Update last login without triggering full document validation
    await User.updateOne({ _id: user._id }, { $set: { lastLogin: new Date() } });

    logger.info(`📝 [AuthService] Generating JWT tokens: ${email}`);

    // Generate tokens
    const tokens = await jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });

    logger.info(`User logged in successfully: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        isEmailVerified: user.isEmailVerified,
      },
      tokens,
    };
  }

  /**
   * Refresh access token
   */
  public async refreshToken(refreshToken: string): Promise<IAuthTokens> {
    const payload = await jwtService.verifyRefreshToken(refreshToken);

    if (!payload) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    // Get user
    const user = await User.findById(payload.userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedError('User not found or deactivated');
    }

    // Revoke old refresh token
    await jwtService.revokeRefreshToken(refreshToken);

    // Generate new tokens
    const tokens = await jwtService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });

    return tokens;
  }

  /**
   * Logout user
   */
  public async logout(refreshToken: string): Promise<void> {
    await jwtService.revokeRefreshToken(refreshToken);
    logger.info('User logged out successfully');
  }

  /**
   * Verify email
   */
  public async verifyEmail(token: string): Promise<void> {
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new BadRequestError('Invalid or expired verification token');
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(user.email, user.firstName);
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
    }

    logger.info(`Email verified for user: ${user.email}`);
  }

  /**
   * Forgot password
   */
  public async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Don't reveal if user exists
      logger.warn(`Password reset requested for non-existent email: ${email}`);
      return;
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, user.firstName, resetToken);
      logger.info(`Password reset email sent to: ${user.email}`);
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  /**
   * Reset password
   */
  public async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      throw new BadRequestError('Invalid or expired reset token');
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Revoke all existing tokens for security
    await jwtService.revokeAllUserTokens(user.id);

    logger.info(`Password reset successful for user: ${user.email}`);
  }
}

export default new AuthService();
