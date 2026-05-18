# Role Management - Practical Code Examples

**Date**: 2026-05-06
**Version**: 1.0
**Purpose**: Comprehensive code examples for implementing role-based and permission-based access control

---

## Table of Contents

1. [Setup & Imports](#setup--imports)
2. [Basic Role Checking](#basic-role-checking)
3. [Permission Checking](#permission-checking)
4. [Middleware Usage](#middleware-usage)
5. [Custom Permissions](#custom-permissions)
6. [Controller Examples](#controller-examples)
7. [Service Layer Examples](#service-layer-examples)
8. [Real-World Scenarios](#real-world-scenarios)
9. [Multi-Tenant Examples](#multi-tenant-examples)
10. [Testing Examples](#testing-examples)

---

## Setup & Imports

### Standard Imports for Role/Permission Features

```typescript
// Authorization service and middleware
import { AuthorizationService } from '@modules/auth/services/authorization.service';
import {
  protect,
  restrictTo,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  isOwnerOrHasPermission,
  requireTenantPermission
} from '@modules/auth/middlewares/auth.middleware';

// Models
import User from '@modules/users/models/User';
import Role from '@modules/roles/models/role';
import Permission from '@modules/roles/models/permission';

// Utils
import asyncHandler from '@shared/middlewares/asyncHandler';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@shared/errors/AppError';
import logger from '@shared/utils/logger';
```

### Initialization

```typescript
// Initialize authorization service
const authService = new AuthorizationService();

// Check if user has permission (with caching)
const hasPermission = await authService.userHasPermission(userId, 'users.create');

// Get user's effective permissions
const permissions = await authService.getEffectivePermissions(userId);

// Check if user has any of specified permissions
const canView = await authService.userHasAnyPermission(userId, [
  'products.view',
  'admin.view',
  'super_admin'
]);
```

---

## Basic Role Checking

### Example 1: Check User Role (Synchronous)

```typescript
// Check if user has specific role
function canManageUsers(user: any): boolean {
  return ['super_admin', 'tenant_admin'].includes(user.role);
}

// Usage in controller
if (!canManageUsers(req.user)) {
  throw new ForbiddenError('Only admins can manage users');
}
```

### Example 2: Check Multiple Roles

```typescript
// Check if user has any of specified roles
function hasManagerAccess(user: any): boolean {
  const managerRoles = ['super_admin', 'tenant_admin', 'staff'];
  return managerRoles.includes(user.role);
}

// Check if user is staff or higher
function isStaffOrAbove(user: any): boolean {
  const staffHierarchy = ['super_admin', 'tenant_admin', 'staff'];
  return staffHierarchy.includes(user.role);
}

// Usage
if (!hasManagerAccess(req.user)) {
  throw new ForbiddenError('Insufficient role');
}
```

### Example 3: Role Hierarchy Check

```typescript
// Define role hierarchy (lower index = higher privilege)
const roleHierarchy: Record<string, number> = {
  'super_admin': 0,
  'tenant_admin': 1,
  'staff': 2,
  'vendor': 3,
  'user': 4,
  'customer': 5,
};

// Check if user role is equal or higher than required
function hasRoleLevel(userRole: string, requiredRole: string): boolean {
  const userLevel = roleHierarchy[userRole];
  const requiredLevel = roleHierarchy[requiredRole];

  if (userLevel === undefined || requiredLevel === undefined) {
    return false;
  }

  return userLevel <= requiredLevel; // Lower number = higher privilege
}

// Usage
if (!hasRoleLevel(req.user.role, 'staff')) {
  throw new ForbiddenError('Staff access or higher required');
}
```

---

## Permission Checking

### Example 4: Simple Permission Check (Async)

```typescript
// Check single permission
async function checkUserPermission(userId: string, permission: string): Promise<boolean> {
  const user = await User.findById(userId);
  if (!user) return false;

  const effectivePermissions = await authService.getEffectivePermissions(userId);
  return effectivePermissions.includes(permission);
}

// Usage in service
const canCreateUsers = await checkUserPermission(req.user.id, 'users.create');
if (!canCreateUsers) {
  throw new ForbiddenError('Missing permission: users.create');
}
```

### Example 5: Check Multiple Permissions (All)

```typescript
// User must have ALL permissions
async function hasAllPermissions(userId: string, permissions: string[]): Promise<boolean> {
  const userPermissions = await authService.getEffectivePermissions(userId);
  return permissions.every(perm => userPermissions.includes(perm));
}

// Usage - User needs both delete AND audit permissions
const canDeleteUsers = await hasAllPermissions(req.user.id, [
  'users.delete',
  'audit.log'
]);

if (!canDeleteUsers) {
  throw new ForbiddenError('Insufficient permissions');
}
```

### Example 6: Check Multiple Permissions (Any)

```typescript
// User must have ANY of these permissions
async function hasAnyPermission(userId: string, permissions: string[]): Promise<boolean> {
  const userPermissions = await authService.getEffectivePermissions(userId);
  return permissions.some(perm => userPermissions.includes(perm));
}

// Usage - User can view reports if they have any of these
const canViewReports = await hasAnyPermission(req.user.id, [
  'reports.view',
  'reports.export',
  'admin.view'
]);

if (!canViewReports) {
  throw new ForbiddenError('Insufficient permissions for reports');
}
```

### Example 7: Permission with Wildcard

```typescript
// Check for wildcard permission
async function hasPermissionOrAdmin(userId: string, permission: string): Promise<boolean> {
  const userPermissions = await authService.getEffectivePermissions(userId);

  // Wildcard admin permission includes everything
  if (userPermissions.includes('*')) return true;

  // Check specific permission
  return userPermissions.includes(permission);
}

// Usage
if (!await hasPermissionOrAdmin(req.user.id, 'products.delete')) {
  throw new ForbiddenError('Insufficient permissions');
}
```

---

## Middleware Usage

### Example 8: Using hasPermission Middleware

```typescript
// Route protection with single permission
router.post('/users',
  protect,
  hasPermission('users.create'),
  asyncHandler(createUser)
);

// Route protection with multiple permissions (ANY)
router.get('/reports',
  protect,
  hasAnyPermission('reports.read', 'reports.export', 'admin.view'),
  asyncHandler(getReports)
);

// Route protection with multiple permissions (ALL)
router.delete('/users/:id',
  protect,
  hasAllPermissions('users.delete', 'audit.log'),
  asyncHandler(deleteUser)
);

// Combined middleware chain
router.put('/products/:id',
  protect,
  requireTenant,
  verifyTenantAccess,
  hasPermission('products.update'),
  asyncHandler(updateProduct)
);
```

### Example 9: restrictTo Middleware (Role-Based - Legacy)

```typescript
// Restrict to specific roles
router.post('/admin/settings',
  protect,
  restrictTo('super_admin', 'tenant_admin'),
  asyncHandler(updateSettings)
);

// Restrict to non-customer roles
router.delete('/orders/:id',
  protect,
  restrictTo('super_admin', 'tenant_admin', 'staff'),
  asyncHandler(cancelOrder)
);

// Restrict to staff and above
router.post('/reports/export',
  protect,
  restrictTo('super_admin', 'tenant_admin', 'staff'),
  asyncHandler(exportReport)
);
```

### Example 10: isOwnerOrHasPermission Middleware

```typescript
// User can edit own post OR has general edit permission
router.put('/posts/:id',
  protect,
  isOwnerOrHasPermission(
    async (id) => await Post.findById(id),
    'posts.edit.any'
  ),
  asyncHandler(updatePost)
);

// User can view own orders OR has view-all permission
router.get('/orders/:id',
  protect,
  isOwnerOrHasPermission(
    async (id) => await Order.findById(id),
    'orders.view.all'
  ),
  asyncHandler(getOrder)
);

// User can delete own profile OR is admin
router.delete('/profile/:id',
  protect,
  isOwnerOrHasPermission(
    async (id) => await User.findById(id),
    'users.delete'
  ),
  asyncHandler(deleteProfile)
);
```

### Example 11: Tenant-Scoped Permissions

```typescript
// Require permission within tenant context
router.post('/products',
  protect,
  requireTenant,
  requireTenantPermission('products.create'),
  asyncHandler(createProduct)
);

// Multiple tenant permissions
router.put('/settings',
  protect,
  requireTenant,
  requireTenantPermission('settings.update'),
  asyncHandler(updateTenantSettings)
);
```

---

## Custom Permissions

### Example 12: Grant Custom Permission to User

```typescript
// Grant one-off permission to user
async function grantCustomPermission(
  userId: string,
  permission: string
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  // Add to customPermissions array if not already there
  if (!user.customPermissions.includes(permission)) {
    user.customPermissions.push(permission);
    await user.save();

    logger.info(`Granted permission ${permission} to user ${userId}`);
  }
}

// Usage
await grantCustomPermission('user-123', 'users.delete');
```

### Example 13: Revoke Custom Permission from User

```typescript
// Revoke custom permission from user
async function revokeCustomPermission(
  userId: string,
  permission: string
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  // Remove from customPermissions array
  user.customPermissions = user.customPermissions.filter(p => p !== permission);
  await user.save();

  logger.info(`Revoked permission ${permission} from user ${userId}`);
}

// Usage
await revokeCustomPermission('user-123', 'users.delete');
```

### Example 14: Deny Permission for User

```typescript
// Explicitly deny permission to user (overrides role permissions)
async function denyPermissionForUser(
  userId: string,
  permission: string
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  // Add to deniedPermissions array
  if (!user.deniedPermissions.includes(permission)) {
    user.deniedPermissions.push(permission);
    await user.save();

    logger.info(`Denied permission ${permission} for user ${userId}`);
  }
}

// Usage - Prevent admin from deleting users
await denyPermissionForUser('user-456', 'users.delete');
```

### Example 15: Temporary Permission (Auto-Expire)

```typescript
// Grant temporary permission that auto-expires
async function grantTemporaryPermission(
  userId: string,
  permission: string,
  durationHours: number = 24
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  // Add permission
  user.customPermissions.push(permission);
  await user.save();

  logger.info(`Granted temporary permission ${permission} to ${userId} for ${durationHours} hours`);

  // Auto-remove after duration
  setTimeout(async () => {
    await revokeCustomPermission(userId, permission);
    logger.info(`Temporary permission ${permission} expired for ${userId}`);
  }, durationHours * 60 * 60 * 1000);
}

// Usage
await grantTemporaryPermission('user-123', 'admin.panel.access', 24);
```

---

## Controller Examples

### Example 16: Create User Controller (Permission-Based)

```typescript
/**
 * Create new user
 * @permission users.create
 */
export const createUser = asyncHandler(async (req, res) => {
  const { email, name, role } = req.body;

  // Permission check (handled by middleware, but shown here)
  const hasPermission = await authService.userHasPermission(
    req.user.id,
    'users.create'
  );

  if (!hasPermission) {
    throw new ForbiddenError('Insufficient permissions to create user');
  }

  // Prevent privilege escalation - users can't create roles higher than theirs
  if (role && roleHierarchy[role] < roleHierarchy[req.user.role]) {
    throw new ForbiddenError('Cannot create user with role higher than yours');
  }

  // Create user
  const newUser = await User.create({
    email,
    name,
    role: role || 'user',
    tenantId: req.tenantId,
    customPermissions: [],
    deniedPermissions: []
  });

  logger.info(`User ${req.user.id} created new user ${newUser.id}`);

  res.status(201).json({
    success: true,
    data: newUser
  });
});
```

### Example 17: Update User Role Controller

```typescript
/**
 * Assign role to user
 * @permission users.manage_roles
 */
export const assignUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { roleId } = req.body;

  // Verify role exists
  const role = await Role.findById(roleId);
  if (!role) {
    throw new NotFoundError('Role not found');
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Tenant check
  if (user.tenantId !== req.tenantId && req.user.role !== 'super_admin') {
    throw new ForbiddenError('Cannot manage users from other tenants');
  }

  // Store previous role for audit
  const previousRole = user.role;

  // Assign new role
  user.role = roleId;
  await user.save();

  // Audit log
  await AuditLog.create({
    action: 'ROLE_ASSIGNED',
    userId: req.user.id,
    targetId: user.id,
    before: previousRole,
    after: roleId,
    tenantId: req.tenantId,
    timestamp: new Date()
  });

  res.json({
    success: true,
    data: user,
    message: `Role assigned to user successfully`
  });
});
```

### Example 18: Delete User with Audit Logging

```typescript
/**
 * Delete user
 * @permission users.delete
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  // Find user
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Tenant check
  if (user.tenantId !== req.tenantId && req.user.role !== 'super_admin') {
    throw new ForbiddenError('Cannot delete users from other tenants');
  }

  // Store user data for audit
  const userData = {
    id: user._id,
    email: user.email,
    role: user.role
  };

  // Soft delete or hard delete
  await User.findByIdAndUpdate(userId, { isActive: false });

  // Audit log
  await AuditLog.create({
    action: 'USER_DELETED',
    userId: req.user.id,
    targetId: user.id,
    before: userData,
    after: null,
    tenantId: req.tenantId,
    timestamp: new Date()
  });

  logger.info(`User ${userId} deleted by ${req.user.id}`);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});
```

### Example 19: Get User Permissions Controller

```typescript
/**
 * Get user's effective permissions
 * @permission users.read or own user
 */
export const getUserPermissions = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  // User can view own permissions or needs permission
  if (userId !== req.user.id.toString()) {
    const hasPermission = await authService.userHasPermission(
      req.user.id,
      'users.read'
    );

    if (!hasPermission) {
      throw new ForbiddenError('Cannot view other users permissions');
    }
  }

  // Get user
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get role with permissions
  const role = await Role.findById(user.role);
  const rolePermissions = role?.permissions || [];

  // Get custom permissions
  const customPermissions = user.customPermissions || [];

  // Get denied permissions
  const deniedPermissions = user.deniedPermissions || [];

  // Calculate effective permissions
  const effectivePermissions = [
    ...rolePermissions,
    ...customPermissions
  ].filter(perm => !deniedPermissions.includes(perm));

  res.json({
    success: true,
    data: {
      userId: user.id,
      role: user.role,
      rolePermissions,
      customPermissions,
      deniedPermissions,
      effectivePermissions: [...new Set(effectivePermissions)]
    }
  });
});
```

---

## Service Layer Examples

### Example 20: Role Service - Create Role

```typescript
/**
 * Create new role
 */
async function createRole(roleData: {
  name: string;
  description: string;
  permissions: string[];
  tenantId?: string;
  inheritsFrom?: string[];
}) {
  // Validate role name doesn't exist
  const existingRole = await Role.findOne({
    name: roleData.name,
    tenantId: roleData.tenantId || null
  });

  if (existingRole) {
    throw new Error(`Role "${roleData.name}" already exists`);
  }

  // Validate permissions exist
  const permissions = await Permission.find({
    name: { $in: roleData.permissions }
  });

  if (permissions.length !== roleData.permissions.length) {
    throw new Error('Some permissions do not exist');
  }

  // Create role
  const role = await Role.create({
    name: roleData.name,
    description: roleData.description,
    permissions: roleData.permissions,
    tenantId: roleData.tenantId,
    inheritsFrom: roleData.inheritsFrom,
    isBuiltIn: false,
    isActive: true,
    createdBy: req.user.id,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  logger.info(`Role ${role.name} created`);
  return role;
}
```

### Example 21: Authorization Service - Get Effective Permissions

```typescript
/**
 * Get user's effective permissions (with inheritance resolution)
 */
async function getEffectivePermissions(userId: string): Promise<string[]> {
  const user = await User.findById(userId);
  if (!user) return [];

  // Get user's role
  const role = await Role.findById(user.role);
  if (!role) return [];

  // Get role permissions including inherited
  const rolePermissions = await resolveRoleHierarchy(role);

  // Get custom permissions
  const customPermissions = user.customPermissions || [];

  // Get denied permissions
  const deniedPermissions = user.deniedPermissions || [];

  // Combine and filter
  const allPermissions = [
    ...rolePermissions,
    ...customPermissions
  ];

  // Remove duplicates and apply denials
  const effectivePermissions = [
    ...new Set(allPermissions)
  ].filter(perm => !deniedPermissions.includes(perm));

  return effectivePermissions;
}

/**
 * Resolve role hierarchy (get all inherited permissions)
 */
async function resolveRoleHierarchy(role: any): Promise<string[]> {
  let permissions = [...role.permissions];

  // If role inherits from other roles, recursively get their permissions
  if (role.inheritsFrom && role.inheritsFrom.length > 0) {
    for (const parentRoleId of role.inheritsFrom) {
      const parentRole = await Role.findById(parentRoleId);
      if (parentRole) {
        const parentPermissions = await resolveRoleHierarchy(parentRole);
        permissions = [...permissions, ...parentPermissions];
      }
    }
  }

  // Remove duplicates
  return [...new Set(permissions)];
}
```

### Example 22: Check Permission with Caching

```typescript
// Simple in-memory cache for permissions
const permissionCache = new Map<string, {
  permissions: string[];
  timestamp: number;
}>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get user permissions with caching
 */
async function getUserPermissionsWithCache(userId: string): Promise<string[]> {
  // Check cache
  const cached = permissionCache.get(userId);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.permissions;
  }

  // Get fresh permissions
  const permissions = await getEffectivePermissions(userId);

  // Store in cache
  permissionCache.set(userId, {
    permissions,
    timestamp: Date.now()
  });

  return permissions;
}

/**
 * Invalidate permission cache for user
 */
function invalidatePermissionCache(userId: string): void {
  permissionCache.delete(userId);
  logger.info(`Permission cache invalidated for user ${userId}`);
}
```

---

## Real-World Scenarios

### Example 23: Multi-Level Approval Workflow

```typescript
/**
 * Multi-level approval for sensitive actions
 * Requires multiple permissions in sequence
 */
async function deleteCriticalUser(
  targetUserId: string,
  approverUserId: string
): Promise<void> {
  const user = await User.findById(targetUserId);
  if (!user) throw new NotFoundError('User not found');

  const approver = await User.findById(approverUserId);
  if (!approver) throw new NotFoundError('Approver not found');

  // Check if approver has permission
  const canApprove = await authService.userHasAllPermissions(
    approverUserId,
    ['users.delete', 'security.critical_action_approve']
  );

  if (!canApprove) {
    throw new ForbiddenError('Cannot approve critical actions');
  }

  // Check if approver is different from requestor (no self-approval)
  if (approverUserId === targetUserId) {
    throw new ForbiddenError('Cannot approve own deletion');
  }

  // Create approval request
  const approval = await ApprovalRequest.create({
    action: 'DELETE_USER',
    targetId: targetUserId,
    requestedBy: targetUserId,
    approvedBy: approverUserId,
    status: 'approved',
    approvedAt: new Date(),
    reason: 'Admin deletion'
  });

  // Delete user
  await User.findByIdAndUpdate(targetUserId, { isActive: false });

  logger.info(`Critical action: User ${targetUserId} deleted, approved by ${approverUserId}`);
}
```

### Example 24: Role-Based Feature Flags

```typescript
/**
 * Check if user can access beta feature
 */
async function canAccessBetaFeature(userId: string, feature: string): Promise<boolean> {
  const user = await User.findById(userId);
  if (!user) return false;

  // Super admins always have access
  if (user.role === 'super_admin') return true;

  // Check if user is in beta testers group
  const betaPermission = `beta.${feature}`;
  const permissions = await authService.getEffectivePermissions(userId);

  return permissions.includes(betaPermission);
}

// Usage
if (await canAccessBetaFeature(req.user.id, 'advanced_analytics')) {
  res.json({ feature: 'Advanced Analytics (Beta)', status: 'enabled' });
} else {
  res.status(403).json({ error: 'Feature not available in your plan' });
}
```

### Example 25: Resource Quota Management

```typescript
/**
 * Check user resource quota based on role
 */
const resourceQuotas: Record<string, Record<string, number>> = {
  'user': { 'projects': 5, 'api_keys': 3, 'files_gb': 1 },
  'vendor': { 'products': 100, 'api_keys': 10, 'storage_gb': 10 },
  'tenant_admin': { 'projects': Infinity, 'api_keys': Infinity, 'files_gb': Infinity },
  'super_admin': { 'projects': Infinity, 'api_keys': Infinity, 'files_gb': Infinity }
};

/**
 * Check if user can create resource
 */
async function canCreateResource(
  userId: string,
  resourceType: string
): Promise<{ allowed: boolean; reason?: string; quota?: number }> {
  const user = await User.findById(userId);
  if (!user) return { allowed: false, reason: 'User not found' };

  const quota = resourceQuotas[user.role]?.[resourceType];
  if (quota === undefined) {
    return { allowed: false, reason: 'Resource type not recognized' };
  }

  if (quota === Infinity) {
    return { allowed: true };
  }

  // Check current usage
  const usage = await getUserResourceUsage(userId, resourceType);
  if (usage >= quota) {
    return {
      allowed: false,
      reason: `Quota exceeded: ${usage}/${quota}`,
      quota
    };
  }

  return { allowed: true, quota };
}
```

---

## Multi-Tenant Examples

### Example 26: Tenant-Specific Roles

```typescript
/**
 * Create tenant-specific role
 */
async function createTenantRole(
  tenantId: string,
  roleData: {
    name: string;
    description: string;
    permissions: string[];
  }
) {
  // Only tenant admins can create tenant-specific roles
  if (req.user.role !== 'tenant_admin' && req.user.role !== 'super_admin') {
    throw new ForbiddenError('Only admins can create roles');
  }

  // Create role with tenant scope
  const role = await Role.create({
    name: roleData.name,
    description: roleData.description,
    permissions: roleData.permissions,
    tenantId, // Scoped to tenant
    isBuiltIn: false,
    isActive: true,
    createdBy: req.user.id
  });

  logger.info(`Tenant-specific role ${role.name} created for tenant ${tenantId}`);
  return role;
}
```

### Example 27: Cross-Tenant Permission Check

```typescript
/**
 * Check permission with tenant isolation
 */
async function checkTenantPermission(
  userId: string,
  tenantId: string,
  permission: string
): Promise<boolean> {
  const user = await User.findById(userId);
  if (!user) return false;

  // Super admin has all permissions in all tenants
  if (user.role === 'super_admin') return true;

  // Regular users must be in the tenant
  if (user.tenantId !== tenantId) {
    return false; // Cross-tenant access denied
  }

  // Check permission within tenant
  const permissions = await authService.getEffectivePermissions(userId);
  return permissions.includes(permission);
}
```

### Example 28: Tenant Data Isolation with Roles

```typescript
/**
 * Get tenant users (respecting role hierarchy)
 */
async function getTenantUsers(
  tenantId: string,
  requesterUserId: string
): Promise<any[]> {
  const requester = await User.findById(requesterUserId);
  if (!requester) throw new UnauthorizedError('User not found');

  // Super admin can see all users in all tenants
  if (requester.role === 'super_admin') {
    return await User.find({});
  }

  // Tenant admin can see users in their tenant
  if (requester.role === 'tenant_admin' && requester.tenantId === tenantId) {
    return await User.find({ tenantId });
  }

  // Staff can see other staff and customers in their tenant
  if (['staff', 'vendor'].includes(requester.role) && requester.tenantId === tenantId) {
    return await User.find({
      tenantId,
      role: { $in: ['staff', 'vendor', 'customer', 'user'] }
    });
  }

  // Regular users only see themselves
  if (requester.tenantId === tenantId) {
    return [requester];
  }

  throw new ForbiddenError('Cannot access users from other tenants');
}
```

---

## Testing Examples

### Example 29: Unit Test - Permission Service

```typescript
describe('AuthorizationService', () => {
  let authService: AuthorizationService;

  beforeEach(() => {
    authService = new AuthorizationService();
  });

  describe('userHasPermission', () => {
    it('should return true if user has permission', async () => {
      const userId = 'user-123';

      // Mock user with admin role
      jest.spyOn(User, 'findById').mockResolvedValue({
        id: userId,
        role: 'super_admin',
        customPermissions: [],
        deniedPermissions: []
      });

      const result = await authService.userHasPermission(userId, 'users.create');
      expect(result).toBe(true);
    });

    it('should return false if user lacks permission', async () => {
      const userId = 'user-456';

      // Mock regular user
      jest.spyOn(User, 'findById').mockResolvedValue({
        id: userId,
        role: 'user',
        customPermissions: [],
        deniedPermissions: []
      });

      const result = await authService.userHasPermission(userId, 'users.delete');
      expect(result).toBe(false);
    });

    it('should respect denied permissions', async () => {
      const userId = 'user-789';

      jest.spyOn(User, 'findById').mockResolvedValue({
        id: userId,
        role: 'tenant_admin',
        customPermissions: [],
        deniedPermissions: ['users.delete'] // Explicitly denied
      });

      const result = await authService.userHasPermission(userId, 'users.delete');
      expect(result).toBe(false);
    });
  });
});
```

### Example 30: Integration Test - Role Management API

```typescript
describe('Role Management API', () => {
  let token: string;

  beforeEach(async () => {
    // Setup: Create admin user and get token
    const adminUser = await User.create({
      email: 'admin@test.com',
      password: 'test123',
      role: 'super_admin'
    });

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'test123' });

    token = response.body.accessToken;
  });

  describe('POST /api/v1/roles', () => {
    it('should create new role with valid data', async () => {
      const response = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'editor',
          description: 'Can edit content',
          permissions: ['posts.create', 'posts.read', 'posts.update']
        });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('editor');
      expect(response.body.data.permissions.length).toBe(3);
    });

    it('should reject duplicate role names', async () => {
      // Create first role
      await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'editor',
          description: 'Can edit content',
          permissions: ['posts.create']
        });

      // Try to create duplicate
      const response = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'editor', // Same name
          description: 'Another editor role',
          permissions: ['posts.read']
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('already exists');
    });

    it('should require admin permission', async () => {
      // Create regular user
      const regularUser = await User.create({
        email: 'user@test.com',
        password: 'test123',
        role: 'user'
      });

      const userResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'user@test.com', password: 'test123' });

      const userToken = userResponse.body.accessToken;

      // Try to create role
      const response = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'viewer',
          description: 'Can view content',
          permissions: ['posts.read']
        });

      expect(response.status).toBe(403);
    });
  });

  describe('PUT /api/v1/users/:userId/role', () => {
    it('should assign role to user', async () => {
      // Create role
      const roleRes = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'moderator',
          permissions: ['posts.moderate', 'comments.delete']
        });

      const roleId = roleRes.body.data.id;

      // Create user
      const userRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ email: 'newuser@test.com', password: 'test123' });

      const userId = userRes.body.data.id;

      // Assign role
      const response = await request(app)
        .put(`/api/v1/users/${userId}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ roleId });

      expect(response.status).toBe(200);
      expect(response.body.data.role).toBe(roleId);
    });
  });
});
```

### Example 31: Permission Middleware Test

```typescript
describe('Permission Middleware', () => {
  describe('hasPermission', () => {
    it('should allow request if user has permission', async () => {
      const mockReq = {
        user: { id: 'user-123' }
      };

      const mockRes = {};
      const mockNext = jest.fn();

      // Mock authorization service
      jest.spyOn(authService, 'userHasPermission').mockResolvedValue(true);

      const middleware = hasPermission('users.create');
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should reject request if user lacks permission', async () => {
      const mockReq = {
        user: { id: 'user-456' }
      };

      const mockRes = {};
      const mockNext = jest.fn();

      jest.spyOn(authService, 'userHasPermission').mockResolvedValue(false);

      const middleware = hasPermission('users.delete');
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Missing required permission')
        })
      );
    });
  });
});
```

---

## Summary

These examples cover:

✅ Basic role checking and hierarchy
✅ Permission checking (single, multiple, any/all)
✅ Middleware usage patterns
✅ Custom permission management
✅ Controller implementations with permission checks
✅ Service layer authorization logic
✅ Real-world scenarios (approvals, quotas, feature flags)
✅ Multi-tenant role management
✅ Comprehensive unit and integration tests

**For implementation**, developers should:
1. Adapt examples to their specific use cases
2. Follow the permission naming convention (`resource.action`)
3. Always validate permissions on backend
4. Use caching for frequently checked permissions
5. Log all permission changes for audit
6. Test thoroughly before production deployment

---

**Document Version**: 1.0
**Date**: 2026-05-06
**Status**: PLANNING PHASE - Part 2 of 5 Role Management Planning Documents
