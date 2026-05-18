# Role Management Enhancement Plan

**Date**: 2026-05-06
**Status**: Planning Phase
**Version**: 1.0

---

## Table of Contents

1. [Current State Analysis](#current-state-analysis)
2. [Proposed Enhancement Overview](#proposed-enhancement-overview)
3. [Architecture & Design](#architecture--design)
4. [Detailed Feature Breakdown](#detailed-feature-breakdown)
5. [API Endpoints Specification](#api-endpoints-specification)
6. [Code Examples](#code-examples)
7. [Implementation Phases](#implementation-phases)
8. [Permission Matrix](#permission-matrix)
9. [Security Considerations](#security-considerations)
10. [Testing Strategy](#testing-strategy)
11. [Database Migrations](#database-migrations)
12. [Deployment Checklist](#deployment-checklist)

---

## Current State Analysis

### ✅ What Exists Today

#### User Model (src/modules/users/models/User.ts)

The system already has a **role field** with 6 predefined roles:

```typescript
role: {
  type: String,
  enum: ['super_admin', 'tenant_admin', 'user', 'customer', 'vendor', 'staff'],
  default: 'user',
}
```

**Available Roles:**
- `super_admin` - System-wide administrator (all permissions)
- `tenant_admin` - Tenant-level administrator
- `user` - Regular authenticated user (default)
- `customer` - Customer user
- `vendor` - Vendor/seller user
- `staff` - Staff member

#### Authentication Middleware (src/modules/auth/middlewares/auth.middleware.ts)

**Existing Middleware:**

1. **`protect`** - Verifies JWT access token
   - Checks Authorization header or cookies
   - Validates token signature and expiry
   - Loads user from database
   - Attaches user to `req.user`

2. **`restrictTo(...roles)`** - Role-based access control
   ```typescript
   export const restrictTo = (...roles: string[]) => {
     return (req, res, next) => {
       if (!roles.includes(req.user.role)) {
         throw new ForbiddenError('You do not have permission...');
       }
       next();
     };
   };
   ```

3. **`requireTenant`** - Ensures user belongs to a tenant
   - Validates `req.user.tenantId` exists

4. **`verifyTenantAccess`** - Tenant ownership or admin access
   - Super admins can access any tenant
   - Other users can only access their tenant

5. **`optionalAuth`** - Optional authentication
   - Attaches user if token exists
   - Doesn't throw error if no token

#### Current Usage in Routes

Example from `src/modules/profiles/routes/vendor.routes.ts`:
```typescript
router.use(restrictTo('super_admin', 'staff'));
```

---

### ❌ What's Missing

1. **Granular Permissions** - Only role-based, no resource-specific permissions
2. **Dynamic Role Management** - No API to create/manage roles
3. **Permission Inheritance** - No hierarchy or inheritance
4. **Custom User Permissions** - Can't grant individual permissions to users
5. **Resource-Level Access** - Can't control access to specific resources (e.g., "user can edit own profile but not others")
6. **Audit Logging** - No tracking of role/permission changes
7. **Permission Management APIs** - No endpoints to manage roles and permissions
8. **Fine-Grained Middleware** - Can't check specific permissions, only roles

---

## Proposed Enhancement Overview

### Vision: Permission-Based Access Control (RBAC+)

Transform from **simple role-based** system to **permission-based with role hierarchy**.

```
┌─────────────────────────────────────────────┐
│     Permission-Based Access Control (RBAC+) │
├─────────────────────────────────────────────┤
│                                             │
│  ✓ Granular permissions (users.create)     │
│  ✓ Dynamic role management                 │
│  ✓ Role inheritance & hierarchy            │
│  ✓ Custom user permissions                 │
│  ✓ Resource-level access control           │
│  ✓ Audit logging                           │
│  ✓ Fine-grained middleware                 │
│                                             │
└─────────────────────────────────────────────┘
         ↑
         │ Enhance existing
         │
┌─────────────────────────────────────────────┐
│    Current Simple Role-Based System         │
├─────────────────────────────────────────────┤
│                                             │
│  • 6 static roles                          │
│  • Role-based middleware                   │
│  • Basic tenant isolation                  │
│  • No permission management APIs           │
│                                             │
└─────────────────────────────────────────────┘
```

### Core Concepts

#### 1. Permissions
- **Granular**: `users.create`, `users.read`, `users.update`, `users.delete`
- **Structure**: `resource.action` (e.g., `products.view`, `orders.cancel`)
- **Tenant-Scoped**: Each permission can be scoped to a tenant
- **Custom**: Can define custom permissions per application

#### 2. Roles
- **Named collections** of permissions
- **Inheritable**: Roles can inherit from other roles
- **Tenant-Scoped**: Roles can be defined globally or per-tenant
- **Hierarchical**: Higher roles inherit all lower role permissions

#### 3. Users with Permissions
- **Primary Role**: User has one primary role
- **Custom Permissions**: User can have additional custom permissions
- **Effective Permissions**: Union of role permissions + custom permissions

#### 4. Authorization Flow

```
Request → Middleware
   ↓
Check JWT Token → Load User
   ↓
Load User's Role → Get Role Permissions
   ↓
Load User's Custom Permissions
   ↓
Check Against Required Permission
   ↓
Allow / Deny
```

---

## Architecture & Design

### Data Models

#### Role Model

```typescript
interface IRole {
  _id: ObjectId;
  name: string;                        // 'admin', 'editor', etc.
  description: string;                 // Role description
  permissions: string[];              // ['users.create', 'posts.read', ...]
  tenantId?: string;                  // Optional - if tenant-scoped
  inheritsFrom?: ObjectId[];          // Parent roles for inheritance
  priority: number;                   // For role hierarchy
  isBuiltIn: boolean;                 // Cannot delete built-in roles
  isActive: boolean;
  createdBy: string;                  // User ID who created
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Permission Model

```typescript
interface IPermission {
  _id: ObjectId;
  name: string;                       // 'users.create'
  resource: string;                   // 'users'
  action: string;                     // 'create'
  description: string;                // What this permission allows
  tenantId?: string;                  // Optional - if tenant-scoped
  createdAt: Date;
  updatedAt: Date;
}
```

#### User Model Updates

```typescript
interface IUser {
  // ... existing fields ...
  role: string;                       // Primary role
  customPermissions: string[];        // Additional permissions granted directly to user
  deniedPermissions: string[];        // Explicitly denied permissions
  isActive: boolean;
  // ... rest of fields ...
}
```

### Service Layer Architecture

```
┌─────────────────────────────────────────────────────┐
│              Authorization Service                  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ├─ RoleService                                    │
│  │  ├─ createRole()                               │
│  │  ├─ assignPermissionsToRole()                  │
│  │  ├─ getRolePermissions()                       │
│  │  ├─ deleteRole()                               │
│  │  └─ getRoleHierarchy()                         │
│  │                                                │
│  ├─ PermissionService                             │
│  │  ├─ createPermission()                         │
│  │  ├─ getAllPermissions()                        │
│  │  ├─ getPermissionsByResource()                 │
│  │  └─ validatePermission()                       │
│  │                                                │
│  └─ AuthorizationService                          │
│     ├─ userHasPermission(user, permission)        │
│     ├─ userHasAnyPermission(user, [...])          │
│     ├─ userHasAllPermissions(user, [...])         │
│     ├─ grantPermissionToUser()                    │
│     ├─ revokePermissionFromUser()                 │
│     ├─ getEffectivePermissions(user)              │
│     └─ canUserAccessResource()                    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Middleware Architecture

```
New Permission Middlewares:

1. hasPermission(permission: string)
   - Checks if user has specific permission
   - Usage: router.post('/users', hasPermission('users.create'), ...)

2. hasAnyPermission(...permissions: string[])
   - Checks if user has ANY of the permissions
   - Usage: router.get('/reports', hasAnyPermission('reports.view', 'admin.view'), ...)

3. hasAllPermissions(...permissions: string[])
   - Checks if user has ALL of the permissions
   - Usage: router.delete('/users/:id', hasAllPermissions('users.delete', 'audit.log'), ...)

4. isOwnerOrHasPermission(resourceGetter, permission)
   - Allows access if user owns the resource OR has permission
   - Usage: router.put('/posts/:id', isOwnerOrHasPermission(getPost, 'posts.edit.any'), ...)

5. requireTenantPermission(permission)
   - Checks permission within user's tenant context
   - Usage: router.post('/products', requireTenantPermission('products.create'), ...)
```

---

## Detailed Feature Breakdown

### Feature 1: Permission System

**Description**: Granular, resource-based permissions system.

**Components**:
- Permission model with `resource.action` naming
- Permission service for CRUD operations
- Permission validation and checking

**Example Permissions**:
```
// User Management
users.create         - Create new user
users.read          - View user details
users.update        - Update user
users.delete        - Delete user
users.manage_roles  - Assign roles to users

// Product Management
products.create     - Create product
products.read       - View product
products.update     - Edit product
products.delete     - Delete product

// Order Management
orders.create       - Create order
orders.read         - View order
orders.update       - Update order
orders.cancel       - Cancel order
orders.fulfill      - Fulfill/ship order

// Report Management
reports.create      - Create report
reports.read        - View report
reports.export      - Export report
reports.delete      - Delete report

// Settings Management
settings.read       - View settings
settings.update     - Update settings
settings.manage     - Full settings control
```

### Feature 2: Dynamic Role Management

**Description**: Create, update, delete, and manage roles dynamically.

**Operations**:
- Create custom roles with specific permissions
- Assign permissions to roles
- Update role permissions
- Delete roles (except built-in)
- Set role hierarchy and inheritance

**Built-in Roles** (cannot be deleted):
- `super_admin` - All permissions (*)
- `tenant_admin` - Tenant-level all permissions
- `user` - Basic user permissions
- `customer` - Customer-specific permissions
- `vendor` - Vendor-specific permissions
- `staff` - Staff-specific permissions

### Feature 3: Role Hierarchy & Inheritance

**Description**: Roles can inherit permissions from other roles.

**Example Hierarchy**:
```
super_admin
    ↓ (inherits all from)
tenant_admin
    ├─ staff
    ├─ vendor
    └─ user
        └─ customer
```

**Inheritance Rules**:
- Child role has all parent role permissions
- Child role can add additional permissions
- Cannot create circular inheritance
- Deny permissions override inherited allows

### Feature 4: Custom User Permissions

**Description**: Grant additional permissions directly to users.

**Use Cases**:
- User temporarily needs admin access: Grant `products.delete` permission
- User should NOT have permission: Add to `deniedPermissions` array
- One-off permission needed: Add directly to user record

**Properties**:
- `customPermissions`: Array of permissions granted directly
- `deniedPermissions`: Array of permissions explicitly denied
- Denied permissions override all others

### Feature 5: Resource-Level Access Control

**Description**: Control access to specific resources based on ownership or permission.

**Pattern**: `isOwnerOrHasPermission()`

**Examples**:
```
// User can edit own profile OR has permission to edit any user
PUT /users/:id → isOwnerOrHasPermission(getUser, 'users.edit.any')

// User can view own orders OR has permission to view all orders
GET /orders/:id → isOwnerOrHasPermission(getOrder, 'orders.view.all')

// User can edit own posts OR has permission to edit any post
PUT /posts/:id → isOwnerOrHasPermission(getPost, 'posts.edit.any')
```

### Feature 6: Audit Logging

**Description**: Track all role and permission changes.

**Tracked Events**:
- Role created/updated/deleted
- Permission assigned to role
- Permission revoked from role
- User role changed
- Custom permission granted to user
- Custom permission revoked from user

**Audit Fields**:
- `userId`: Who made the change
- `action`: What was changed
- `targetId`: What was changed (user ID, role ID, etc.)
- `before`: Previous value
- `after`: New value
- `timestamp`: When it changed
- `tenantId`: Which tenant (if applicable)

### Feature 7: Tenant-Scoped Roles

**Description**: Support for both global and tenant-specific roles.

**Global Roles**:
- Available to all tenants
- Defined at system level
- Example: `super_admin`, `tenant_admin`

**Tenant Roles**:
- Specific to individual tenants
- Tenant admins can create custom roles
- Example: `tenant_1_custom_editor`, `tenant_2_finance_lead`

---

## API Endpoints Specification

### Role Management Endpoints

#### 1. Create Role
```http
POST /api/v1/roles
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "editor",
  "description": "Can edit content",
  "permissions": ["posts.create", "posts.read", "posts.update", "media.upload"],
  "tenantId": "optional-tenant-id",
  "inheritsFrom": ["user"]
}

Response: 201 Created
{
  "_id": "role-123",
  "name": "editor",
  "description": "Can edit content",
  "permissions": ["posts.create", "posts.read", "posts.update", "media.upload"],
  "tenantId": null,
  "createdBy": "user-456",
  "createdAt": "2026-05-06T10:00:00Z"
}
```

**Required Permission**: `roles.create`

#### 2. List All Roles
```http
GET /api/v1/roles?tenantId=optional-tenant-id&includeBuiltIn=true
Authorization: Bearer {token}

Response: 200 OK
{
  "data": [
    {
      "_id": "role-1",
      "name": "super_admin",
      "description": "System administrator",
      "permissions": ["*"],
      "isBuiltIn": true
    },
    {
      "_id": "role-123",
      "name": "editor",
      "description": "Can edit content",
      "permissions": [...]
    }
  ],
  "total": 2,
  "page": 1,
  "limit": 10
}
```

**Required Permission**: `roles.read`

#### 3. Get Role Details
```http
GET /api/v1/roles/:roleId
Authorization: Bearer {token}

Response: 200 OK
{
  "_id": "role-123",
  "name": "editor",
  "description": "Can edit content",
  "permissions": ["posts.create", "posts.read", "posts.update"],
  "inheritsFrom": ["user"],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update", "profile.read"],
  "createdBy": "user-456",
  "createdAt": "2026-05-06T10:00:00Z"
}
```

**Required Permission**: `roles.read`

#### 4. Update Role
```http
PUT /api/v1/roles/:roleId
Authorization: Bearer {token}
Content-Type: application/json

{
  "description": "Updated description",
  "permissions": ["posts.create", "posts.read", "posts.update", "posts.delete"],
  "inheritsFrom": ["user"]
}

Response: 200 OK
{
  "_id": "role-123",
  "name": "editor",
  "description": "Updated description",
  "permissions": ["posts.create", "posts.read", "posts.update", "posts.delete"],
  "updatedAt": "2026-05-06T11:00:00Z"
}
```

**Required Permission**: `roles.update`

#### 5. Delete Role
```http
DELETE /api/v1/roles/:roleId
Authorization: Bearer {token}

Response: 204 No Content
```

**Required Permission**: `roles.delete`
**Restrictions**: Cannot delete built-in roles

#### 6. Assign Permissions to Role
```http
POST /api/v1/roles/:roleId/permissions
Authorization: Bearer {token}
Content-Type: application/json

{
  "permissions": ["users.create", "users.delete"]
}

Response: 200 OK
{
  "_id": "role-123",
  "name": "editor",
  "permissions": ["posts.create", "posts.read", "posts.update", "users.create", "users.delete"],
  "updatedAt": "2026-05-06T11:00:00Z"
}
```

**Required Permission**: `roles.manage_permissions`

### User Role Assignment Endpoints

#### 1. Assign Role to User
```http
PUT /api/v1/users/:userId/role
Authorization: Bearer {token}
Content-Type: application/json

{
  "roleId": "role-123"
}

Response: 200 OK
{
  "_id": "user-456",
  "email": "user@example.com",
  "role": "editor",
  "customPermissions": [],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update"],
  "updatedAt": "2026-05-06T11:00:00Z"
}
```

**Required Permission**: `users.manage_roles`

#### 2. Get User Permissions
```http
GET /api/v1/users/:userId/permissions
Authorization: Bearer {token}

Response: 200 OK
{
  "userId": "user-456",
  "role": "editor",
  "rolePermissions": ["posts.create", "posts.read", "posts.update"],
  "customPermissions": ["media.delete"],
  "deniedPermissions": [],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update", "media.delete"]
}
```

**Required Permission**: `users.read` or own user

#### 3. Grant Custom Permission to User
```http
POST /api/v1/users/:userId/permissions
Authorization: Bearer {token}
Content-Type: application/json

{
  "permission": "users.delete"
}

Response: 200 OK
{
  "_id": "user-456",
  "customPermissions": ["media.delete", "users.delete"],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update", "media.delete", "users.delete"]
}
```

**Required Permission**: `users.manage_permissions`

#### 4. Revoke Custom Permission from User
```http
DELETE /api/v1/users/:userId/permissions/:permission
Authorization: Bearer {token}

Response: 200 OK
{
  "_id": "user-456",
  "customPermissions": ["media.delete"],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update", "media.delete"]
}
```

**Required Permission**: `users.manage_permissions`

#### 5. Deny Permission for User
```http
POST /api/v1/users/:userId/denied-permissions
Authorization: Bearer {token}
Content-Type: application/json

{
  "permission": "users.delete"
}

Response: 200 OK
{
  "_id": "user-456",
  "deniedPermissions": ["users.delete"],
  "effectivePermissions": ["posts.create", "posts.read", "posts.update"]
}
```

**Required Permission**: `users.manage_permissions`

### Permission Management Endpoints

#### 1. List All Permissions
```http
GET /api/v1/permissions?resource=users&limit=10&page=1
Authorization: Bearer {token}

Response: 200 OK
{
  "data": [
    {
      "_id": "perm-1",
      "name": "users.create",
      "resource": "users",
      "action": "create",
      "description": "Create new user"
    },
    {
      "_id": "perm-2",
      "name": "users.read",
      "resource": "users",
      "action": "read",
      "description": "View user details"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 10
}
```

**Required Permission**: `permissions.read`

#### 2. Get Permissions by Resource
```http
GET /api/v1/permissions/resource/users
Authorization: Bearer {token}

Response: 200 OK
{
  "resource": "users",
  "permissions": [
    {
      "_id": "perm-1",
      "name": "users.create",
      "action": "create",
      "description": "Create new user"
    },
    {
      "_id": "perm-2",
      "name": "users.read",
      "action": "read",
      "description": "View user details"
    },
    {
      "_id": "perm-3",
      "name": "users.update",
      "action": "update",
      "description": "Update user"
    },
    {
      "_id": "perm-4",
      "name": "users.delete",
      "action": "delete",
      "description": "Delete user"
    }
  ]
}
```

**Required Permission**: `permissions.read`

---

## Code Examples

### Example 1: Protecting Routes with Permissions

#### Current Approach (Role-Based)
```typescript
router.post('/users',
  protect,
  restrictTo('super_admin', 'tenant_admin'),
  createUser
);
```

#### New Approach (Permission-Based)
```typescript
router.post('/users',
  protect,
  hasPermission('users.create'),
  createUser
);
```

#### Benefits
- More flexible: Can grant permission to any role
- Granular: Can grant individual permissions to users
- Tenant-aware: Can have tenant-specific permissions

---

### Example 2: Using Multiple Permission Checks

#### Check if user has ANY of these permissions
```typescript
router.get('/reports',
  protect,
  hasAnyPermission('reports.read', 'reports.export', 'admin.view'),
  getReports
);
```

#### Check if user has ALL of these permissions
```typescript
router.delete('/users/:id',
  protect,
  hasAllPermissions('users.delete', 'audit.log', 'security.review'),
  deleteUser
);
```

---

### Example 3: Resource Ownership + Permission Check

```typescript
// User can edit their own post OR has permission to edit any post
router.put('/posts/:id',
  protect,
  isOwnerOrHasPermission(getPost, 'posts.edit.any'),
  updatePost
);

// Implementation
async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);
  const isOwner = post.createdBy.equals(req.user.id);
  const hasPermission = req.user.effectivePermissions.includes('posts.edit.any');

  if (!isOwner && !hasPermission) {
    throw new ForbiddenError('You cannot edit this post');
  }

  // Update post...
}
```

---

### Example 4: Granting Custom Permission in Code

```typescript
// Grant temporary admin access to a user
async function grantTemporaryAccess(userId, permission, durationHours) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $addToSet: { customPermissions: permission } },
    { new: true }
  );

  // Set expiration
  setTimeout(async () => {
    await User.findByIdAndUpdate(
      userId,
      { $pull: { customPermissions: permission } },
      { new: true }
    );
    console.log(`Temporary permission expired for user ${userId}`);
  }, durationHours * 60 * 60 * 1000);

  return user;
}
```

---

### Example 5: Creating Custom Role

```typescript
async function createEditorRole(tenantId) {
  const editorRole = await Role.create({
    name: 'editor',
    description: 'Can create and edit content',
    tenantId,
    permissions: [
      'posts.create',
      'posts.read',
      'posts.update',
      'media.upload',
      'media.delete'
    ],
    inheritsFrom: [],
    createdBy: req.user.id
  });

  return editorRole;
}
```

---

### Example 6: Check User Permission in Service

```typescript
async function getEffectivePermissions(userId) {
  const user = await User.findById(userId).populate('role');

  // Get role permissions
  const rolePermissions = user.role?.permissions || [];

  // Get custom permissions
  const customPermissions = user.customPermissions || [];

  // Get denied permissions
  const deniedPermissions = user.deniedPermissions || [];

  // Calculate effective permissions
  const effectivePermissions = [
    ...rolePermissions,
    ...customPermissions
  ].filter(perm => !deniedPermissions.includes(perm));

  return [...new Set(effectivePermissions)]; // Remove duplicates
}
```

---

### Example 7: Assign Role with API Call

```typescript
// Using Express route handler
router.put('/users/:id/role',
  protect,
  restrictTo('super_admin', 'tenant_admin'),
  async (req, res, next) => {
    try {
      const { roleId } = req.body;

      // Verify role exists
      const role = await Role.findById(roleId);
      if (!role) {
        throw new NotFoundError('Role not found');
      }

      // Assign role to user
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role: roleId },
        { new: true }
      );

      // Log audit
      await AuditLog.create({
        action: 'ROLE_ASSIGNED',
        targetId: user._id,
        userId: req.user.id,
        before: user.role,
        after: roleId,
        tenantId: req.tenantId
      });

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
);
```

---

### Example 8: Middleware Implementation

```typescript
// hasPermission middleware
export const hasPermission = (requiredPermission: string) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      // Get user's effective permissions
      const permissions = await getEffectivePermissions(req.user.id);

      // Check for wildcard admin permission
      if (permissions.includes('*')) {
        return next();
      }

      // Check for specific permission
      if (!permissions.includes(requiredPermission)) {
        throw new ForbiddenError(
          `Missing required permission: ${requiredPermission}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// hasAnyPermission middleware
export const hasAnyPermission = (...permissions: string[]) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      const userPermissions = await getEffectivePermissions(req.user.id);
      const hasAny = permissions.some(perm => userPermissions.includes(perm));

      if (!hasAny) {
        throw new ForbiddenError('Insufficient permissions');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// isOwnerOrHasPermission middleware
export const isOwnerOrHasPermission = (
  resourceGetter: (id: string) => Promise<any>,
  permission: string
) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      // Get the resource
      const resource = await resourceGetter(req.params.id);
      if (!resource) {
        throw new NotFoundError('Resource not found');
      }

      // Check ownership
      const isOwner = resource.createdBy?.equals?.(req.user.id) ||
                     resource.userId?.equals?.(req.user.id) ||
                     resource.ownerId?.equals?.(req.user.id);

      if (isOwner) {
        return next();
      }

      // Check permission
      const userPermissions = await getEffectivePermissions(req.user.id);
      if (!userPermissions.includes(permission)) {
        throw new ForbiddenError('Cannot access this resource');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
```

---

## Implementation Phases

### Phase 1: Database Models (30 minutes)

**Tasks**:
1. Create Role model with schema
2. Create Permission model with schema
3. Update User model to add `customPermissions` and `deniedPermissions` fields
4. Create database indexes for optimized queries
5. Verify models compile without errors

**Files to Create**:
- `src/modules/roles/models/role.ts`
- `src/modules/roles/models/permission.ts`

**Files to Update**:
- `src/modules/users/models/User.ts`

---

### Phase 2: Service Layer (45 minutes)

**Tasks**:
1. Create RoleService with CRUD operations
2. Create PermissionService with permission management
3. Create AuthorizationService with permission checking logic
4. Implement role hierarchy resolution
5. Implement effective permissions calculation
6. Add tenant-scoped permission checks

**Files to Create**:
- `src/modules/roles/services/role.service.ts`
- `src/modules/roles/services/permission.service.ts`
- `src/modules/auth/services/authorization.service.ts`

---

### Phase 3: Middleware (30 minutes)

**Tasks**:
1. Create `hasPermission()` middleware
2. Create `hasAnyPermission()` middleware
3. Create `hasAllPermissions()` middleware
4. Create `isOwnerOrHasPermission()` middleware
5. Create `requireTenantPermission()` middleware
6. Update existing `protect` middleware to include permissions

**Files to Create**:
- `src/modules/auth/middlewares/permission.middleware.ts`

**Files to Update**:
- `src/modules/auth/middlewares/auth.middleware.ts`

---

### Phase 4: API Endpoints (1 hour)

**Tasks**:
1. Create role controller with all CRUD operations
2. Create role routes with all endpoints
3. Create permission routes
4. Create user role assignment routes
5. Add request validation
6. Add error handling

**Files to Create**:
- `src/modules/roles/controllers/role.controller.ts`
- `src/modules/roles/routes.ts`
- `src/modules/users/routes/role-management.routes.ts`

**Files to Update**:
- `src/app.ts` - Register new routes

---

### Phase 5: Seeding & Migrations (30 minutes)

**Tasks**:
1. Create migration script to add new fields to User model
2. Create seed script for default roles and permissions
3. Create seed script for default role-permission mappings
4. Create audit log model and collection
5. Test migrations and seeds

**Files to Create**:
- `src/database/migrations/add-permission-system.ts`
- `src/database/seeds/default-roles.seed.ts`
- `src/database/seeds/default-permissions.seed.ts`
- `src/modules/audit/models/auditLog.ts`

---

### Phase 6: Documentation (30 minutes)

**Tasks**:
1. Update Swagger/OpenAPI documentation
2. Update API reference documentation
3. Create permission matrix document
4. Create usage examples
5. Create troubleshooting guide

---

## Permission Matrix

### Default Roles & Their Permissions

#### Super Admin
```
ALL PERMISSIONS (*)
```

#### Tenant Admin
```
users.*              - All user operations
products.*           - All product operations
orders.*             - All order operations
settings.*           - All settings operations
reports.*            - All report operations
roles.read           - View roles
roles.manage         - Manage tenant roles
```

#### Staff
```
users.read           - View users
users.update         - Update users (except roles)
products.*           - All product operations
orders.read          - View orders
orders.update        - Update orders (not cancel/delete)
orders.fulfill       - Fulfill orders
reports.read         - View reports
reports.export       - Export reports
```

#### Vendor
```
products.create      - Create products
products.read        - Read own products
products.update      - Update own products
orders.read          - Read own orders
orders.update        - Update own orders (not cancel)
```

#### User
```
profile.read         - Read own profile
profile.update       - Update own profile
orders.read          - Read own orders
posts.read           - Read posts
```

#### Customer
```
(Inherits from User)
profile.read         - Read own profile
profile.update       - Update own profile
orders.create        - Create orders
orders.read          - Read own orders
orders.cancel        - Cancel own orders
payments.read        - Read own payments
support.create       - Create support tickets
```

---

## Security Considerations

### 1. Authorization Best Practices

- ✅ Always check permissions on backend, never trust frontend
- ✅ Use allowlist approach: Grant only needed permissions
- ✅ Log all permission changes for audit
- ✅ Implement permission caching with short TTL
- ✅ Validate permissions on every request
- ✅ Check both role and custom permissions

### 2. Privilege Escalation Prevention

- ✅ Users cannot assign roles higher than their own
- ✅ Super admin actions require additional verification
- ✅ Tenant admins cannot modify global roles
- ✅ Cannot grant permissions user doesn't have themselves
- ✅ Audit all role and permission changes

### 3. Tenant Isolation

- ✅ Users can only see/manage roles within their tenant
- ✅ Super admin is only exception
- ✅ Filter all queries by tenantId
- ✅ Validate tenantId in request context
- ✅ Prevent cross-tenant permission access

### 4. Rate Limiting

- ✅ Rate limit permission checks to prevent DOS
- ✅ Cache permission results with short TTL
- ✅ Implement exponential backoff for permission service
- ✅ Monitor permission check latency

### 5. Audit & Compliance

- ✅ Log all role changes: WHO, WHAT, WHEN, WHERE
- ✅ Log all permission grants/revokes
- ✅ Log all permission denials (failed checks)
- ✅ Retain audit logs for compliance (configurable)
- ✅ Provide audit log export for compliance reports

### 6. Token & Session Security

- ✅ Include permissions in JWT token
- ✅ Refresh permissions on token refresh
- ✅ Invalidate permissions on role change
- ✅ Use secure HTTP-only cookies for sensitive data
- ✅ Implement session timeout

---

## Testing Strategy

### Unit Tests

**RoleService Tests**:
- Create role
- Update role
- Delete role (with restrictions)
- Assign permissions
- Get role hierarchy
- Resolve effective permissions

**PermissionService Tests**:
- Create permission
- Get permission by resource
- Validate permission format
- Check duplicate permissions

**AuthorizationService Tests**:
- Check single permission
- Check multiple permissions (any/all)
- Check custom permissions
- Check denied permissions
- Calculate effective permissions

### Integration Tests

**Role API Tests**:
- Create role (success & failure)
- List roles with pagination
- Update role
- Delete role (success & failure)
- Assign permissions to role

**User Role Tests**:
- Assign role to user
- Get user permissions
- Grant custom permission
- Revoke custom permission
- Deny permission

**Permission Checks**:
- hasPermission middleware
- hasAnyPermission middleware
- isOwnerOrHasPermission middleware
- Role inheritance works correctly

### Security Tests

- Privilege escalation attempts fail
- Cross-tenant access prevented
- Permission denial works
- Audit logs are created
- Expired permissions are revoked

---

## Database Migrations

### Migration 1: Add Permission Fields to User

```typescript
// Before
{
  _id: ObjectId,
  email: String,
  role: String,
  // ... other fields
}

// After
{
  _id: ObjectId,
  email: String,
  role: String,
  customPermissions: [String],      // New field
  deniedPermissions: [String],      // New field
  // ... other fields
}
```

### Migration 2: Create Role & Permission Collections

Create new collections:
- `roles` - Role definitions
- `permissions` - Permission definitions
- `auditlogs` - Audit trail

### Migration 3: Seed Default Data

Create default roles and permissions:
```javascript
db.roles.insertMany([
  { name: 'super_admin', permissions: ['*'], isBuiltIn: true },
  { name: 'tenant_admin', permissions: [...], isBuiltIn: true },
  // ... more roles
]);

db.permissions.insertMany([
  { name: 'users.create', resource: 'users', action: 'create' },
  { name: 'users.read', resource: 'users', action: 'read' },
  // ... more permissions
]);
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] Code review completed
- [ ] All tests passing (unit, integration, security)
- [ ] Documentation reviewed and complete
- [ ] Rollback plan prepared
- [ ] Backup of production database created
- [ ] Team notified of deployment

### Deployment Steps

- [ ] Apply database migrations
- [ ] Seed default roles and permissions
- [ ] Deploy API code
- [ ] Update Swagger documentation
- [ ] Run smoke tests
- [ ] Verify role management APIs work
- [ ] Monitor error logs for issues

### Post-Deployment

- [ ] Verify all services running
- [ ] Check error logs for issues
- [ ] Test permission checks work correctly
- [ ] Verify audit logs are being created
- [ ] Update user documentation
- [ ] Train team on new permission system
- [ ] Monitor performance metrics

---

## Future Enhancements

### Short Term (Week 2-3)

- [ ] Role templates for common scenarios
- [ ] Permission templates for resources
- [ ] Bulk role assignment
- [ ] Permission export/import
- [ ] Role versioning

### Medium Term (Month 2)

- [ ] Dynamic permission groups
- [ ] Time-based permissions (expires at)
- [ ] Conditional permissions (based on resource attributes)
- [ ] Permission delegation (user can grant subset of permissions)
- [ ] Advanced audit reporting

### Long Term (Month 3+)

- [ ] Machine learning-based anomaly detection
- [ ] Self-service role request workflow
- [ ] Approval workflows for sensitive permissions
- [ ] OAuth2 scope mapping
- [ ] Attribute-based access control (ABAC)

---

## Success Criteria

✅ All role management APIs functional
✅ Permission checking works correctly
✅ Audit logs capturing all changes
✅ Documentation complete and tested
✅ All tests passing
✅ Zero permission escalation vulnerabilities
✅ Performance metrics acceptable
✅ Team trained and comfortable with system

---

**Document Version**: 1.0
**Last Updated**: 2026-05-06
**Status**: PLANNING PHASE - AWAITING APPROVAL FOR IMPLEMENTATION
