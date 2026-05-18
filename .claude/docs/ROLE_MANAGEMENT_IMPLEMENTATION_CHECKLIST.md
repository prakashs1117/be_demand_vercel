# Role Management - Implementation Checklist

**Date**: 2026-05-06
**Version**: 1.0
**Purpose**: Step-by-step checklist and implementation guide for role management system

---

## Table of Contents

1. [Pre-Implementation](#pre-implementation)
2. [Phase 1: Database Setup](#phase-1-database-setup)
3. [Phase 2: Models](#phase-2-models)
4. [Phase 3: Services](#phase-3-services)
5. [Phase 4: Middleware](#phase-4-middleware)
6. [Phase 5: API Controllers](#phase-5-api-controllers)
7. [Phase 6: API Routes](#phase-6-api-routes)
8. [Phase 7: Database Migrations](#phase-7-database-migrations)
9. [Phase 8: Testing](#phase-8-testing)
10. [Phase 9: Documentation](#phase-9-documentation)
11. [Phase 10: Deployment](#phase-10-deployment)

---

## Pre-Implementation

### Requirements Review

- [ ] Review ROLE_MANAGEMENT_PLAN.md (architecture)
- [ ] Review ROLE_MANAGEMENT_EXAMPLES.md (code patterns)
- [ ] Review ROLE_MANAGEMENT_DATABASE_SCHEMA.md (data models)
- [ ] Review ROLE_MANAGEMENT_API_SPEC.md (API specifications)
- [ ] Confirm API endpoints with stakeholders
- [ ] Identify existing integrations that need role support
- [ ] Plan for backward compatibility with current role system
- [ ] Determine rollout strategy (gradual vs. full cutover)

### Environment Setup

- [ ] Create feature branch: `feature/role-management-system`
- [ ] Install dependencies: `npm install` (all deps should exist)
- [ ] Verify TypeScript compilation: `npm run build`
- [ ] Run existing tests: `npm test`
- [ ] Check code style: `npm run lint`
- [ ] Document design decisions in commit messages

---

## Phase 1: Database Setup

**Estimated Time**: 15 minutes

### Create Database Collections

- [ ] Create `roles` collection with validation
- [ ] Create `permissions` collection with validation
- [ ] Create `auditlogs` collection with validation
- [ ] Create database indexes for performance
- [ ] Test collection creation in MongoDB

### Verify Indexes

- [ ] Verify `roles` unique index on (name, tenantId)
- [ ] Verify `permissions` unique index on name
- [ ] Verify `auditlogs` TTL index for auto-cleanup
- [ ] Test index performance with sample queries

**Checklist**:

```bash
- [ ] Database migration created: 001-create-collections.ts
- [ ] Indexes created and tested
- [ ] Document structure validated
- [ ] Test connection to all collections
```

---

## Phase 2: Models

**Estimated Time**: 45 minutes

### Create Role Model

**File**: `src/modules/roles/models/role.ts`

```typescript
- [ ] Define IRole interface
- [ ] Create roleSchema with all fields
- [ ] Add validation rules
- [ ] Add index definitions
- [ ] Add pre-save hooks for:
  - [ ] Normalize slug
  - [ ] Validate permissions exist
  - [ ] Prevent circular inheritance
- [ ] Add pre-delete hooks to prevent built-in deletion
- [ ] Export Role model
- [ ] Test schema compilation
```

### Create Permission Model

**File**: `src/modules/roles/models/permission.ts`

```typescript
- [ ] Define IPermission interface
- [ ] Create permissionSchema
- [ ] Add validation for action enum
- [ ] Add index definitions
- [ ] Add pre-save hooks for:
  - [ ] Validate resource.action format
  - [ ] Prevent duplicate permissions
- [ ] Export Permission model
- [ ] Test schema compilation
```

### Update User Model

**File**: `src/modules/users/models/User.ts`

```typescript
- [ ] Add customPermissions: string[] field
- [ ] Add deniedPermissions: string[] field
- [ ] Update User interface
- [ ] Add default values: both default to []
- [ ] Add validation rules
- [ ] Verify backward compatibility
- [ ] Test schema update
```

### Create AuditLog Model

**File**: `src/modules/audit/models/auditLog.ts`

```typescript
- [ ] Define IAuditLog interface
- [ ] Create auditLogSchema
- [ ] Add TTL index (90 days)
- [ ] Add compound indexes for queries
- [ ] Add pre-save hooks for timestamp
- [ ] Export AuditLog model
- [ ] Test schema compilation
```

### Model Testing

```bash
- [ ] Compile all models: npm run build
- [ ] No TypeScript errors
- [ ] Test Role model creation
- [ ] Test Permission model creation
- [ ] Test User model update
- [ ] Test AuditLog model creation
```

---

## Phase 3: Services

**Estimated Time**: 2 hours

### Create RoleService

**File**: `src/modules/roles/services/role.service.ts`

- [ ] Implement `createRole()`
  - [ ] Validate role name uniqueness
  - [ ] Validate permissions exist
  - [ ] Check privilege level
  - [ ] Create role document
  - [ ] Create audit log
- [ ] Implement `getRoles()` with pagination
  - [ ] Support tenant filtering
  - [ ] Support search
  - [ ] Support sorting
- [ ] Implement `getRoleById()`
  - [ ] Resolve role hierarchy
  - [ ] Calculate effective permissions
- [ ] Implement `updateRole()`
  - [ ] Validate changes
  - [ ] Prevent built-in role modification (except permissions)
  - [ ] Create audit log
- [ ] Implement `deleteRole()`
  - [ ] Prevent built-in role deletion
  - [ ] Check if users assigned
  - [ ] Delete role
  - [ ] Create audit log
- [ ] Implement `getRoleHierarchy()`
  - [ ] Get parent roles
  - [ ] Get inherited permissions
- [ ] Unit tests for all methods

### Create PermissionService

**File**: `src/modules/roles/services/permission.service.ts`

- [ ] Implement `createPermission()`
  - [ ] Validate format: resource.action
  - [ ] Check uniqueness
  - [ ] Create permission
- [ ] Implement `getPermissions()` with filtering
  - [ ] Support resource filter
  - [ ] Support action filter
  - [ ] Support search
- [ ] Implement `getPermissionsByResource()`
  - [ ] Group by action
- [ ] Implement `validatePermission()`
  - [ ] Check permission exists
- [ ] Implement `deprecatePermission()`
  - [ ] Mark as deprecated
  - [ ] Warn on usage
- [ ] Unit tests

### Create AuthorizationService

**File**: `src/modules/auth/services/authorization.service.ts`

- [ ] Implement `getEffectivePermissions(userId)`
  - [ ] Get user's role
  - [ ] Resolve role hierarchy
  - [ ] Add custom permissions
  - [ ] Subtract denied permissions
  - [ ] Return deduped array
- [ ] Implement `userHasPermission(userId, permission)`
  - [ ] Check effective permissions
  - [ ] Check for wildcard (*)
- [ ] Implement `userHasAnyPermission(userId, permissions[])`
  - [ ] Check if user has any
- [ ] Implement `userHasAllPermissions(userId, permissions[])`
  - [ ] Check if user has all
- [ ] Implement `grantPermissionToUser()`
  - [ ] Add to customPermissions
  - [ ] Remove from deniedPermissions if exists
  - [ ] Create audit log
- [ ] Implement `revokePermissionFromUser()`
  - [ ] Remove from customPermissions
  - [ ] Create audit log
- [ ] Implement `denyPermissionForUser()`
  - [ ] Add to deniedPermissions
  - [ ] Create audit log
- [ ] Implement `assignRoleToUser()`
  - [ ] Validate role exists
  - [ ] Check privilege level
  - [ ] Update user
  - [ ] Create audit log
- [ ] Add permission caching with TTL
- [ ] Unit tests

### Create AuditService

**File**: `src/modules/audit/services/audit.service.ts`

- [ ] Implement `logAction()`
  - [ ] Create audit log entry
  - [ ] Track before/after
  - [ ] Capture user and IP
- [ ] Implement `getAuditLogs()`
  - [ ] Support filtering
  - [ ] Support sorting
  - [ ] Support pagination
- [ ] Implement `getResourceHistory()`
  - [ ] Get all changes for resource
- [ ] Implement `exportAuditLogs()`
  - [ ] Support CSV
  - [ ] Support JSON
  - [ ] Support date range
- [ ] Unit tests

### Service Testing

```bash
- [ ] All services compile: npm run build
- [ ] No TypeScript errors
- [ ] Mock databases created
- [ ] All unit tests pass: npm test -- services
- [ ] Test permission resolution
- [ ] Test audit logging
```

---

## Phase 4: Middleware

**Estimated Time**: 1 hour

### Create Permission Middleware

**File**: `src/modules/auth/middlewares/permission.middleware.ts`

- [ ] Implement `hasPermission(permission: string)`
  - [ ] Check authentication
  - [ ] Get user permissions
  - [ ] Verify permission
- [ ] Implement `hasAnyPermission(...permissions[])`
  - [ ] Check any of permissions
- [ ] Implement `hasAllPermissions(...permissions[])`
  - [ ] Check all permissions
- [ ] Implement `isOwnerOrHasPermission(getter, permission)`
  - [ ] Check resource ownership
  - [ ] Fall back to permission check
- [ ] Implement `requireTenantPermission(permission)`
  - [ ] Ensure tenant context
  - [ ] Check permission within tenant
- [ ] Add error handling
- [ ] Add logging

### Update Existing Middleware

**File**: `src/modules/auth/middlewares/auth.middleware.ts`

- [ ] Update `protect` to attach `user.effectivePermissions` (optional)
- [ ] Keep `restrictTo` for backward compatibility
- [ ] Update `verifyTenantAccess` to work with new permission system
- [ ] Add deprecation notices in comments

### Middleware Testing

```bash
- [ ] Middleware compiles
- [ ] Test each middleware with mock requests
- [ ] Test with valid tokens
- [ ] Test with invalid/missing permissions
- [ ] Test with expired permissions
- [ ] Test error responses
```

---

## Phase 5: API Controllers

**Estimated Time**: 1.5 hours

### Role Controller

**File**: `src/modules/roles/controllers/role.controller.ts`

- [ ] Implement `createRole()`
  - [ ] Parse request body
  - [ ] Call RoleService
  - [ ] Return 201 response
  - [ ] Error handling
- [ ] Implement `getRoles()`
  - [ ] Handle pagination
  - [ ] Call RoleService
  - [ ] Return 200 response
- [ ] Implement `getRoleById()`
  - [ ] Validate roleId
  - [ ] Call RoleService
  - [ ] Return role with effective permissions
- [ ] Implement `updateRole()`
  - [ ] Validate roleId and body
  - [ ] Call RoleService
  - [ ] Return updated role
- [ ] Implement `deleteRole()`
  - [ ] Validate roleId
  - [ ] Call RoleService
  - [ ] Return 204 response
- [ ] Implement `assignPermissionsToRole()`
  - [ ] Validate permissions
  - [ ] Add/remove as specified
  - [ ] Return updated role
- [ ] All wrapped with asyncHandler

### Permission Controller

**File**: `src/modules/roles/controllers/permission.controller.ts`

- [ ] Implement `getPermissions()`
  - [ ] Support filtering
  - [ ] Support pagination
- [ ] Implement `getPermissionsByResource()`
  - [ ] Return grouped permissions
- [ ] Implement `getPermissionById()`
  - [ ] Return permission details
- [ ] All wrapped with asyncHandler

### User Role Controller

**File**: `src/modules/users/controllers/user-role.controller.ts`

- [ ] Implement `assignUserRole()`
  - [ ] Validate user and role
  - [ ] Call AuthorizationService
  - [ ] Create audit log
- [ ] Implement `getUserPermissions()`
  - [ ] Check authorization
  - [ ] Return all permission types
- [ ] Implement `grantCustomPermission()`
  - [ ] Validate permission
  - [ ] Grant to user
  - [ ] Return updated user
- [ ] Implement `revokeCustomPermission()`
  - [ ] Revoke from user
  - [ ] Return updated user
- [ ] Implement `denyPermission()`
  - [ ] Add to denied list
  - [ ] Return updated user
- [ ] Implement `removeDeniedPermission()`
  - [ ] Remove from denied list
  - [ ] Return updated user
- [ ] All wrapped with asyncHandler

### Audit Controller

**File**: `src/modules/audit/controllers/audit.controller.ts`

- [ ] Implement `getAuditLogs()`
  - [ ] Support filtering
  - [ ] Support pagination
- [ ] Implement `getResourceHistory()`
  - [ ] Get all changes for resource
- [ ] Implement `exportAuditLogs()`
  - [ ] Support CSV/JSON formats
  - [ ] Set appropriate headers
- [ ] All wrapped with asyncHandler

### Controller Testing

```bash
- [ ] All controllers compile
- [ ] Test each endpoint with mock requests
- [ ] Test validation
- [ ] Test error responses
- [ ] Test authorization checks
```

---

## Phase 6: API Routes

**Estimated Time**: 45 minutes

### Create Routes

**Files**:
- `src/modules/roles/routes.ts`
- `src/modules/users/routes/role-management.routes.ts`
- `src/modules/audit/routes.ts`

- [ ] Create role routes
  - [ ] `POST /roles` - Create
  - [ ] `GET /roles` - List
  - [ ] `GET /roles/:roleId` - Get one
  - [ ] `PUT /roles/:roleId` - Update
  - [ ] `DELETE /roles/:roleId` - Delete
  - [ ] `POST /roles/:roleId/permissions` - Assign permissions
- [ ] Create permission routes
  - [ ] `GET /permissions` - List all
  - [ ] `GET /permissions/:permissionId` - Get one
  - [ ] `GET /permissions/resource/:resource` - Get by resource
- [ ] Create user role routes
  - [ ] `PUT /users/:userId/role` - Assign role
  - [ ] `GET /users/:userId/permissions` - Get permissions
  - [ ] `POST /users/:userId/permissions` - Grant permission
  - [ ] `DELETE /users/:userId/permissions/:permission` - Revoke permission
  - [ ] `POST /users/:userId/denied-permissions` - Deny permission
  - [ ] `DELETE /users/:userId/denied-permissions/:permission` - Remove denial
- [ ] Create audit routes
  - [ ] `GET /audit/logs` - List logs
  - [ ] `GET /audit/logs/:resourceType/:resourceId` - Resource history
  - [ ] `GET /audit/export` - Export logs
- [ ] Add middleware to all routes:
  - [ ] `protect` for authentication
  - [ ] `hasPermission` for authorization
- [ ] Add JSDoc/Swagger annotations
- [ ] Add request validation schemas

### Register Routes in App

**File**: `src/app.ts`

- [ ] Import new routes
- [ ] Register role routes: `app.use('/api/v1/roles', roleRoutes)`
- [ ] Register permission routes: included in role routes
- [ ] Register user role routes: `app.use('/api/v1/users', userRoleRoutes)`
- [ ] Register audit routes: `app.use('/api/v1/audit', auditRoutes)`

### Routes Testing

```bash
- [ ] Routes compile
- [ ] Routes register without errors
- [ ] Test with Postman/curl
- [ ] Verify 404 for unknown routes
- [ ] Verify middleware execution order
```

---

## Phase 7: Database Migrations

**Estimated Time**: 30 minutes

### Create Migrations

**Files**: `src/database/migrations/`

- [ ] Migration 1: `001-add-permissions-to-users.ts`
  - [ ] Add customPermissions field
  - [ ] Add deniedPermissions field
  - [ ] Rollback script

- [ ] Migration 2: `002-create-role-permission-collections.ts`
  - [ ] Create collections with validation
  - [ ] Create indexes
  - [ ] Rollback script

- [ ] Migration 3: `003-seed-default-roles-permissions.ts`
  - [ ] Create system permissions
  - [ ] Create built-in roles
  - [ ] Assign permissions to roles
  - [ ] Rollback script

### Create Seed Scripts

**Files**: `src/database/seeds/`

- [ ] `default-permissions.seed.ts`
  - [ ] Define all system permissions
  - [ ] Create permissions in DB

- [ ] `default-roles.seed.ts`
  - [ ] Define built-in roles
  - [ ] Create roles in DB
  - [ ] Assign permissions

- [ ] `sample-roles.seed.ts` (optional)
  - [ ] Create sample custom roles

### Test Migrations

```bash
- [ ] Run migrations up: npm run migration:run
- [ ] Verify collections created
- [ ] Verify indexes created
- [ ] Verify seed data inserted
- [ ] Test rollback: migration:down
- [ ] Verify data reverted
- [ ] Run migrations again
- [ ] Verify idempotent
```

---

## Phase 8: Testing

**Estimated Time**: 2 hours

### Unit Tests

- [ ] Role Service tests
  - [ ] createRole tests
  - [ ] updateRole tests
  - [ ] deleteRole tests
  - [ ] getRoleById tests
  - [ ] Hierarchy resolution tests
- [ ] Permission Service tests
  - [ ] createPermission tests
  - [ ] getPermissions tests
  - [ ] validatePermission tests
- [ ] Authorization Service tests
  - [ ] getEffectivePermissions tests
  - [ ] userHasPermission tests
  - [ ] Permission caching tests
- [ ] Audit Service tests
  - [ ] logAction tests
  - [ ] getAuditLogs tests

### Middleware Tests

- [ ] hasPermission middleware tests
- [ ] hasAnyPermission middleware tests
- [ ] isOwnerOrHasPermission middleware tests
- [ ] Test with mock users and permissions

### Integration Tests

- [ ] Role API integration tests
  - [ ] Create role flow
  - [ ] Update role flow
  - [ ] Delete role restrictions
- [ ] User Role assignment tests
  - [ ] Assign role to user
  - [ ] Get user permissions
  - [ ] Grant custom permission
- [ ] Permission checking tests
  - [ ] Test middleware on protected routes
  - [ ] Test permission denial
  - [ ] Test privilege escalation prevention
- [ ] Audit logging tests
  - [ ] Verify audit logs created
  - [ ] Verify correct data captured

### Security Tests

- [ ] [ ] Test privilege escalation attempts
- [ ] [ ] Test cross-tenant access prevention
- [ ] [ ] Test built-in role modification prevention
- [ ] [ ] Test permission denial override
- [ ] [ ] Test invalid permission strings

### Test Execution

```bash
- [ ] npm test -- roles
- [ ] npm test -- auth/authorization
- [ ] npm test -- audit
- [ ] npm test -- integration
- [ ] npm test (full suite)
- [ ] Ensure >80% coverage
- [ ] No failing tests
- [ ] No console errors
```

---

## Phase 9: Documentation

**Estimated Time**: 1 hour

### API Documentation

- [ ] Update Swagger/OpenAPI docs
- [ ] Test `/api/v1/docs` loads correctly
- [ ] Verify all endpoints documented
- [ ] Verify request/response schemas
- [ ] Test examples in Swagger

### Developer Documentation

- [ ] Create ROLE_MANAGEMENT_DEVELOPER_GUIDE.md
  - [ ] How to add new permissions
  - [ ] How to create custom roles
  - [ ] How to protect routes
  - [ ] Common patterns
- [ ] Create ROLE_MANAGEMENT_TROUBLESHOOTING.md
  - [ ] Common issues and solutions
  - [ ] Permission checking debugging
  - [ ] Audit log queries
- [ ] Update existing documentation
  - [ ] Update ARCHITECTURE.md
  - [ ] Update CLAUDE.md with role management info

### User Documentation

- [ ] Create user guide for role management UI (future)
- [ ] Create admin guide for permission management
- [ ] Create troubleshooting guide

### Update Documentation Index

**File**: `.claude/docs/DOCUMENTATION_INDEX.md`

- [ ] Add Role Management Planning section
- [ ] Link to all 5 role management docs
- [ ] Update statistics
- [ ] Update table of contents

---

## Phase 10: Deployment

**Estimated Time**: 2 hours

### Pre-Deployment Checklist

- [ ] Code review completed
- [ ] All tests passing
- [ ] Coverage >80%
- [ ] Linting passes: `npm run lint`
- [ ] No security vulnerabilities: `npm audit`
- [ ] Staging deployment successful
- [ ] Smoke tests pass in staging
- [ ] Documentation reviewed

### Deployment Steps

```bash
# 1. Create release branch
- [ ] git checkout -b release/role-management-v1.0

# 2. Run final build
- [ ] npm run build
- [ ] npm test
- [ ] npm run lint

# 3. Backup production database
- [ ] mongodump --uri="mongodb://..." --out=/backups/pre-role-mgmt

# 4. Run migrations
- [ ] npm run migration:run

# 5. Seed data
- [ ] npm run seed:default-permissions
- [ ] npm run seed:default-roles

# 6. Deploy code
- [ ] Deploy to production
- [ ] Verify services running
- [ ] Check logs for errors

# 7. Smoke tests
- [ ] curl /health
- [ ] Verify role creation works
- [ ] Verify permission checking works
- [ ] Verify audit logging works

# 8. Monitor
- [ ] Check error logs
- [ ] Monitor performance metrics
- [ ] Check for permission errors
```

### Post-Deployment

- [ ] Verify all endpoints functional
- [ ] Test role assignment workflow
- [ ] Test permission checking
- [ ] Verify audit logs created
- [ ] Monitor for 24 hours
- [ ] Gather team feedback
- [ ] Document any issues
- [ ] Create post-mortem if needed
- [ ] Update deployment documentation

### Rollback Plan

If deployment fails:

```bash
- [ ] Stop serving traffic
- [ ] Restore database from backup
- [ ] Revert code to previous version
- [ ] Restart services
- [ ] Verify rollback successful
- [ ] Communicate status to team
```

---

## Quick Reference

### File Structure to Create

```
src/
├── modules/
│   ├── roles/
│   │   ├── models/
│   │   │   ├── role.ts (NEW)
│   │   │   └── permission.ts (NEW)
│   │   ├── services/
│   │   │   ├── role.service.ts (NEW)
│   │   │   └── permission.service.ts (NEW)
│   │   ├── controllers/
│   │   │   └── role.controller.ts (NEW)
│   │   └── routes.ts (NEW)
│   ├── auth/
│   │   ├── services/
│   │   │   └── authorization.service.ts (NEW)
│   │   └── middlewares/
│   │       ├── permission.middleware.ts (NEW)
│   │       └── auth.middleware.ts (UPDATED)
│   ├── users/
│   │   ├── models/
│   │   │   └── User.ts (UPDATED)
│   │   ├── controllers/
│   │   │   └── user-role.controller.ts (NEW)
│   │   └── routes/
│   │       └── role-management.routes.ts (NEW)
│   └── audit/
│       ├── models/
│       │   └── auditLog.ts (NEW)
│       ├── services/
│       │   └── audit.service.ts (NEW)
│       ├── controllers/
│       │   └── audit.controller.ts (NEW)
│       └── routes.ts (NEW)
├── database/
│   ├── migrations/
│   │   ├── 001-add-permissions-to-users.ts (NEW)
│   │   ├── 002-create-role-permission-collections.ts (NEW)
│   │   └── 003-seed-default-roles-permissions.ts (NEW)
│   └── seeds/
│       ├── default-permissions.seed.ts (NEW)
│       ├── default-roles.seed.ts (NEW)
│       └── sample-roles.seed.ts (NEW)
└── app.ts (UPDATED - add new routes)
```

### Key Files to Update

- `src/app.ts` - Register new routes
- `src/modules/users/models/User.ts` - Add permission fields
- `.claude/docs/DOCUMENTATION_INDEX.md` - Add role management docs

---

## Success Metrics

- [ ] All endpoints returning correct status codes
- [ ] Permission checking working on protected routes
- [ ] Audit logs created for all changes
- [ ] No privilege escalation vulnerabilities
- [ ] Cross-tenant access prevented
- [ ] Built-in roles protected from deletion
- [ ] Permission caching working (<5ms checks)
- [ ] Tests passing (>80% coverage)
- [ ] Documentation complete
- [ ] Team trained on new system
- [ ] No production incidents in first 48 hours

---

**Document Version**: 1.0
**Date**: 2026-05-06
**Status**: PLANNING PHASE - Part 5 of 5 Role Management Planning Documents (FINAL)

---

## Next Steps After Approval

Once this comprehensive plan is approved by stakeholders:

1. ✅ All 5 planning documents completed
2. Schedule kickoff meeting with team
3. Begin Phase 1 (Database Setup)
4. Follow checklist sequentially
5. Track progress in GitHub issues
6. Weekly status updates
7. Code reviews at each phase
8. Testing after each phase
9. Deploy to staging after Phase 9
10. Deploy to production after all tests pass

**Estimated Total Implementation Time**: 12-15 hours (spread over 1-2 weeks)

---
