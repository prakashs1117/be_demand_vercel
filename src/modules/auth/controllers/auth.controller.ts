import { Request, Response } from 'express';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import authService from '../services/auth.service';
import { config } from '@config/environment';
import { logServiceOperation, logError } from '@shared/middlewares/apiLogger';
import logger from '@shared/utils/logger';

class AuthController {
  /**
   * Register new user
   * POST /api/v1/auth/register
   */
  public register = asyncHandler(async (req: Request, res: Response) => {
    const { user, tokens } = await authService.register(req.body);

    // Set refresh token in HTTP-only cookie (for web apps)
    this.setRefreshTokenCookie(res, tokens.refreshToken);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      data: {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken, // For mobile apps
      },
    });
  });

  /**
   * Login user
   * POST /api/v1/auth/login
   */
  public login = asyncHandler(async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const { email, password } = req.body;

    try {
      logger.info(`🔐 Login attempt [${requestId}]`, {
        requestId,
        email,
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });

      logServiceOperation(requestId, 'AuthController', 'login', {
        email,
        step: 'Calling auth service',
      });

      const { user, tokens } = await authService.login(email, password);

      logger.info(`✅ Login successful [${requestId}]`, {
        requestId,
        userId: user.id,
        email: user.email,
        tenantId: user.tenantId,
      });

      // Set refresh token in HTTP-only cookie (for web apps)
      this.setRefreshTokenCookie(res, tokens.refreshToken);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken, // For mobile apps
        },
      });
    } catch (error: any) {
      logger.error(`❌ Login failed [${requestId}]`, {
        requestId,
        email,
        errorMessage: error?.message,
        errorName: error?.name,
        errorStack: error?.stack,
      });

      logError(requestId, 'POST /api/v1/auth/login', error, {
        email,
        errorType: error?.name,
      });

      throw error;
    }
  });

  /**
   * Refresh access token
   * POST /api/v1/auth/refresh
   */
  public refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    const tokens = await authService.refreshToken(refreshToken);

    // Set new refresh token in HTTP-only cookie (for web apps)
    this.setRefreshTokenCookie(res, tokens.refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken, // For mobile apps
      },
    });
  });

  /**
   * Logout user
   * POST /api/v1/auth/logout
   */
  public logout = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      domain: config.cookie.domain,
    });

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  });

  /**
   * Verify email
   * POST /api/v1/auth/verify-email
   */
  public verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const { token } = req.body;
    await authService.verifyEmail(token);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
    });
  });

  /**
   * Forgot password
   * POST /api/v1/auth/forgot-password
   */
  public forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    await authService.forgotPassword(email);

    res.status(200).json({
      success: true,
      message: 'If the email exists, a password reset link has been sent',
    });
  });

  /**
   * Reset password
   * POST /api/v1/auth/reset-password
   */
  public resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body;
    await authService.resetPassword(token, password);

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
    });
  });

  /**
   * Get current user
   * GET /api/v1/auth/me
   */
  public getMe = asyncHandler(async (req: Request, res: Response) => {
    const u = req.user as any;
    res.status(200).json({
      success: true,
      message: 'OK',
      data: {
        user: {
          id: u.id ?? u._id?.toString(),
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: u.role,
        },
      },
    });
  });

  /**
   * Helper: Set refresh token cookie
   */
  private setRefreshTokenCookie(res: Response, refreshToken: string): void {
    const cookieOptions = {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite as 'strict' | 'lax' | 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      domain: config.cookie.domain,
    };

    res.cookie('refreshToken', refreshToken, cookieOptions);
  }
}

export default new AuthController();
