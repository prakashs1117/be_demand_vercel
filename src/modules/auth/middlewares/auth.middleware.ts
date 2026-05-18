import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError, ForbiddenError } from '@shared/errors/AppError';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import jwtService from '../services/jwt.service';
import User from '@modules/users/models/User';
import { IJwtPayload } from '@shared/interfaces';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload & { id: string };
      tenantId?: string;
    }
  }
}

/**
 * Protect routes - verify access token
 */
export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  let token: string | undefined;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new UnauthorizedError('Access token is required');
  }

  try {
    // Verify token
    const decoded = jwtService.verifyAccessToken(token);

    // Check if user still exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('User account is deactivated');
    }

    // Attach user to request
    req.user = {
      id: user.id,
      userId: decoded.userId,
      email: user.email,
      role: user.role,
      tenantId: decoded.tenantId,
      firstName: user.firstName,
      lastName: user.lastName,
    } as any;

    if (decoded.tenantId) {
      req.tenantId = decoded.tenantId;
    }

    next();
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Invalid or expired token');
  }
});

/**
 * Restrict access to specific roles
 */
export const restrictTo = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('You do not have permission to perform this action');
    }

    next();
  };
};

/**
 * Ensure user belongs to a tenant
 */
export const requireTenant = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  if (!req.user.tenantId) {
    throw new ForbiddenError('Tenant access required');
  }

  next();
};

/**
 * Verify tenant ownership or admin access
 */
export const verifyTenantAccess = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const requestedTenantId = req.params.tenantId || req.body.tenantId;

  // Super admin can access all tenants
  if (req.user.role === 'super_admin') {
    return next();
  }

  // Check if user belongs to the requested tenant
  if (req.user.tenantId !== requestedTenantId) {
    throw new ForbiddenError('Access denied to this tenant');
  }

  next();
};

/**
 * Optional authentication - attach user if token exists but don't require it
 */
export const optionalAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      try {
        const decoded = jwtService.verifyAccessToken(token);
        const user = await User.findById(decoded.userId);

        if (user && user.isActive) {
          req.user = {
            id: user.id,
            userId: decoded.userId,
            email: user.email,
            role: user.role,
            tenantId: decoded.tenantId,
            firstName: user.firstName,
            lastName: user.lastName,
          } as any;

          if (decoded.tenantId) {
            req.tenantId = decoded.tenantId;
          }
        }
      } catch (error) {
        // Token is invalid but we don't throw error
        // just continue without user
      }
    }

    next();
  }
);
