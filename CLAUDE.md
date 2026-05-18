# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
npm run dev          # Start dev server (port 4000, uses .env.dev)
npm run dev:qa       # Start QA server (port 4000, uses .env.qa)
npm run build        # Compile TypeScript to dist/
npm run start:prod   # Run production build (uses .env.prod)
```

### Testing & Quality
```bash
npm test             # Run tests with coverage
npm run test:watch   # Run tests in watch mode
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format code with Prettier
```

### Database Migrations
```bash
npm run migration:create  # Create new migration
npm run migration:run     # Run pending migrations
```

## Architecture Overview

### Multi-Tenant Database Strategy

This application implements a **database-per-tenant** multi-tenancy model:

- **Master Database** (`DatabaseManager` in `src/config/database.ts`): Stores super admins, tenant metadata, and cross-tenant data
- **Tenant Databases** (`TenantManager` in `src/database/tenantManager.ts`): Each tenant gets an isolated MongoDB database with naming pattern `tenant_{tenantId}`
- **Dynamic Connections**: Tenant connections are created on-demand and cached in memory
- **Automatic Provisioning**: Tenant databases auto-create with default collections (`users`, `settings`)

Key methods:
- `tenantManager.getTenantConnection(tenantId)` - Get/create tenant DB connection
- `tenantManager.getTenantModel(tenantId, modelName, schema)` - Get tenant-specific model
- `tenantManager.provisionTenant(tenantId)` - Initialize new tenant database

### Environment Configuration

The app uses **environment-specific config files** with automatic password injection:

- `NODE_ENV` determines which file loads: `dev`→`.env.dev`, `qa`→`.env.qa`, `prod`→`.env.prod`
- MongoDB password is stored separately (`MONGODB_PASSWORD`) and automatically injected into `MONGODB_URI`
- Configuration is validated with Joi schema at startup (`src/config/environment.ts`)
- Development defaults to port 4000 (changed from 5000 due to macOS AirTunes conflict)

### Authentication & Authorization

JWT-based authentication with dual-token strategy:

1. **Access Token** (15min): Short-lived, sent in response body, used in `Authorization: Bearer` header
2. **Refresh Token** (7d): Stored in Redis + HTTP-only cookie, used to refresh access tokens

Auth middleware chain (`src/modules/auth/middlewares/auth.middleware.ts`):
- `protect` - Verify access token, attach `req.user` and `req.tenantId`
- `restrictTo(...roles)` - Require specific roles (`super_admin`, `tenant_admin`, `user`)
- `requireTenant` - Ensure user belongs to a tenant
- `verifyTenantAccess` - Check tenant ownership or super admin access
- `optionalAuth` - Attach user if token exists, but don't require it

### Module Structure

Modules follow vertical slice architecture in `src/modules/{module}/`:

```
auth/
├── controllers/    # Request handlers
├── services/       # Business logic
├── middlewares/    # Module-specific middleware
├── models/         # Mongoose schemas
├── validators/     # Joi validation schemas
└── routes.ts       # Route definitions
```

When adding new modules:
1. Create module directory with above structure
2. Import and register routes in `src/app.ts` (line 113)
3. Routes automatically get API versioning (`/api/v1/{module}`) and rate limiting

### Path Aliases (tsconfig)

Use these import aliases instead of relative paths:

```typescript
import { config } from '@config/environment';
import User from '@modules/users/models/User';
import logger from '@shared/utils/logger';
import tenantManager from '@database/tenantManager';
```

### Redis Usage

Redis is **optional** but recommended for production:

- **Primary Use**: Distributed rate limiting (stores request counts per IP)
- **Graceful Degradation**: Falls back to in-memory rate limiting if Redis unavailable
- **Rate Limiters** (`src/shared/middlewares/rateLimiter.ts`):
  - `apiLimiter` - 100 req/15min (general API)
  - `authLimiter` - 5 req/15min (login attempts)
  - `registerLimiter` - 3 req/hour (account creation)
  - `passwordResetLimiter` - 3 req/hour
  - `uploadLimiter` - 20 req/hour

### Request Flow

```
Client Request
  → Rate Limiter (Redis-backed)
  → Security (Helmet, CORS)
  → Body Parser
  → Routes (/api/v1/{module})
  → Auth Middleware (protect, restrictTo, etc.)
  → Controller
  → Service (business logic)
  → Database (master or tenant-specific)
  → Response
```

### Error Handling

Centralized error handling in `src/shared/middlewares/errorHandler.ts`:

- Use `asyncHandler()` wrapper for async route handlers (auto-catches errors)
- Custom error classes in `src/shared/errors/AppError.ts`
- All errors logged via Winston with daily rotation
- 404 handled by `notFoundHandler` middleware

### Logging

Winston logger configured in `src/shared/utils/logger.ts`:

- Development: Console + file (combined, error, exceptions, rejections)
- Production: File only with log rotation
- Logs stored in `logs/` directory with daily rotation
- Use `logger.info()`, `logger.error()`, `logger.warn()`, etc.

## Working with Tenants

When building tenant-aware features:

1. **Authentication**: Routes must use `protect` middleware to get `req.tenantId`
2. **Database Access**: Use `tenantManager.getTenantConnection(req.tenantId)` to get tenant DB
3. **Models**: Get tenant-specific models via `tenantManager.getTenantModel(tenantId, 'User', UserSchema)`
4. **Authorization**: Use `verifyTenantAccess` middleware to ensure user can access requested tenant
5. **Super Admins**: Can access all tenants (role check in middleware)

Example tenant-aware route:
```typescript
router.get('/data', protect, requireTenant, verifyTenantAccess, async (req, res) => {
  const tenantConn = await tenantManager.getTenantConnection(req.tenantId!);
  const TenantModel = tenantConn.model('Data', DataSchema);
  const data = await TenantModel.find();
  res.json({ data });
});
```

## API Documentation

- Swagger annotations use JSDoc comments above routes
- Access interactive docs at `http://localhost:4000/api/v1/docs`
- Swagger config in `src/config/swagger.ts`
- JSON spec available at `http://localhost:4000/api/v1/docs.json`

## Health Checks

- `/health` - Overall system health (MongoDB + Redis)
- `/health/ready` - Readiness probe (MongoDB only)
- `/health/live` - Liveness probe (always returns 200)

## Key Files

- `src/server.ts` - Entry point, connection initialization, graceful shutdown
- `src/app.ts` - Express setup, middleware, routes registration
- `src/config/environment.ts` - Environment variable validation and config object
- `src/config/database.ts` - Master database connection manager
- `src/database/tenantManager.ts` - Tenant database connection manager
- `src/modules/auth/middlewares/auth.middleware.ts` - Authentication & authorization
