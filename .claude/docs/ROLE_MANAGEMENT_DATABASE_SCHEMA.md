# Role Management - Database Schema & Design

**Date**: 2026-05-06
**Version**: 1.0
**Purpose**: Comprehensive database schema design for role and permission management system

---

## Table of Contents

1. [Overview](#overview)
2. [Data Models](#data-models)
3. [Mongoose Schemas](#mongoose-schemas)
4. [Database Collections](#database-collections)
5. [Indexes & Optimization](#indexes--optimization)
6. [Migration Strategy](#migration-strategy)
7. [Seed Data](#seed-data)
8. [Relationships & Constraints](#relationships--constraints)

---

## Overview

### Database Architecture

```
┌────────────────────────────────────────────────────┐
│         Master Database (Shared)                    │
├────────────────────────────────────────────────────┤
│                                                    │
│  users (super admins only)                        │
│  roles (global roles)                             │
│  permissions (global permissions)                 │
│  auditlogs (cross-tenant audit trail)             │
│                                                    │
└────────────────────────────────────────────────────┘
         ↓                    ↓                    ↓
    ┌─────────┐         ┌─────────┐         ┌─────────┐
    │ Tenant 1│         │ Tenant 2│         │ Tenant 3│
    │ Database│         │ Database│         │ Database│
    ├─────────┤         ├─────────┤         ├─────────┤
    │ users   │         │ users   │         │ users   │
    │ roles   │         │ roles   │         │ roles   │
    │ perms   │         │ perms   │         │ perms   │
    │ audit   │         │ audit   │         │ audit   │
    └─────────┘         └─────────┘         └─────────┘
```

### Collections

- **users** - User accounts with role assignments
- **roles** - Role definitions with permission mappings
- **permissions** - Permission catalog with resource/action breakdown
- **auditlogs** - Audit trail for all role/permission changes

---

## Data Models

### Role Model

```typescript
interface IRole {
  _id: ObjectId;
  name: string;                    // 'admin', 'editor', 'viewer'
  slug?: string;                   // 'admin' (lowercase, URL-safe)
  description: string;             // Human-readable description
  permissions: string[];          // Array of permission IDs or names
  tenantId?: ObjectId;            // Optional - if tenant-scoped
  priority: number;               // Role hierarchy level (lower = higher privilege)
  inheritsFrom?: ObjectId[];      // Parent roles for inheritance
  isBuiltIn: boolean;             // Cannot delete built-in roles
  isActive: boolean;              // Soft delete flag
  metadata?: Record<string, any>; // Additional custom data
  createdBy: ObjectId;            // User who created role
  updatedBy?: ObjectId;           // User who last updated
  createdAt: Date;
  updatedAt: Date;
}
```

### Permission Model

```typescript
interface IPermission {
  _id: ObjectId;
  name: string;                   // 'users.create', 'posts.read'
  resource: string;               // 'users', 'posts', 'orders'
  action: string;                 // 'create', 'read', 'update', 'delete'
  description: string;            // 'Create new user'
  category?: string;              // 'user_management', 'content'
  tenantId?: ObjectId;            // Optional - if tenant-scoped
  isSystem: boolean;              // Cannot delete system permissions
  deprecatedAt?: Date;            // Permission deprecation date
  createdAt: Date;
  updatedAt: Date;
}
```

### User Model (Updated)

```typescript
interface IUser {
  // ... existing fields ...
  _id: ObjectId;
  email: string;
  emailVerified: boolean;
  password: string;
  firstName: string;
  lastName: string;
  avatar?: string;

  // Multi-tenancy
  tenantId: ObjectId;             // User's primary tenant
  tenants?: ObjectId[];           // Additional tenants user belongs to

  // Role & Permissions (NEW)
  role: ObjectId | string;        // Primary role
  customPermissions: string[];    // Additional permissions granted directly
  deniedPermissions: string[];    // Explicitly denied permissions

  // Status
  isActive: boolean;              // Soft delete flag
  isEmailVerified: boolean;
  isPhoneVerified?: boolean;

  // Metadata
  lastLogin?: Date;
  lastLoginIP?: string;
  loginAttempts: number;
  lockedUntil?: Date;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}
```

### AuditLog Model

```typescript
interface IAuditLog {
  _id: ObjectId;
  action: string;                 // 'ROLE_CREATED', 'PERMISSION_ASSIGNED'
  actionType: 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN';
  resource: string;               // 'role', 'permission', 'user'
  resourceId: ObjectId;           // ID of affected resource
  userId: ObjectId;               // User who made the change
  tenantId?: ObjectId;            // Tenant context

  // Change tracking
  before?: Record<string, any>;   // Previous state
  after?: Record<string, any>;    // New state
  changes?: {                      // Specific field changes
    field: string;
    oldValue: any;
    newValue: any;
  }[];

  // Additional context
  ip?: string;
  userAgent?: string;
  statusCode?: number;
  errorMessage?: string;

  // Timestamps
  timestamp: Date;
}
```

---

## Mongoose Schemas

### Role Schema

```typescript
// src/modules/roles/models/role.ts

import { Schema, model, Document } from 'mongoose';

interface IRole extends Document {
  name: string;
  slug: string;
  description: string;
  permissions: string[];
  tenantId?: Schema.Types.ObjectId;
  priority: number;
  inheritsFrom?: Schema.Types.ObjectId[];
  isBuiltIn: boolean;
  isActive: boolean;
  metadata?: Record<string, any>;
  createdBy: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      unique: false, // Unique per tenant
      trim: true,
      minlength: 2,
      maxlength: 50
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      maxlength: 500
    },
    permissions: {
      type: [String],
      default: [],
      required: true
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      default: null, // Global role if null
      sparse: true
    },
    priority: {
      type: Number,
      required: true,
      default: 100
    },
    inheritsFrom: {
      type: [Schema.Types.ObjectId],
      ref: 'Role',
      default: []
    },
    isBuiltIn: {
      type: Boolean,
      default: false,
      immutable: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    collection: 'roles'
  }
);

// Unique compound index: name + tenantId
roleSchema.index({ name: 1, tenantId: 1 }, { unique: true });

// Index for tenant queries
roleSchema.index({ tenantId: 1, isActive: 1 });

// Index for inheritance hierarchy
roleSchema.index({ inheritsFrom: 1 });

// Index for priority sorting
roleSchema.index({ priority: 1 });

// Prevent deletion of built-in roles
roleSchema.pre('findByIdAndDelete', async function() {
  const role = await this.model.findById(this.getFilter()._id);
  if (role?.isBuiltIn) {
    throw new Error('Cannot delete built-in role');
  }
});

export const Role = model<IRole>('Role', roleSchema);
```

### Permission Schema

```typescript
// src/modules/roles/models/permission.ts

import { Schema, model, Document } from 'mongoose';

interface IPermission extends Document {
  name: string;
  resource: string;
  action: string;
  description: string;
  category?: string;
  tenantId?: Schema.Types.ObjectId;
  isSystem: boolean;
  deprecatedAt?: Date;
}

const permissionSchema = new Schema<IPermission>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    resource: {
      type: String,
      required: true,
      lowercase: true
    },
    action: {
      type: String,
      required: true,
      lowercase: true,
      enum: ['create', 'read', 'update', 'delete', 'execute', 'manage']
    },
    description: {
      type: String,
      required: true,
      maxlength: 500
    },
    category: {
      type: String,
      lowercase: true,
      default: 'general'
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      default: null,
      sparse: true
    },
    isSystem: {
      type: Boolean,
      default: false,
      immutable: true
    },
    deprecatedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    collection: 'permissions'
  }
);

// Index for resource queries
permissionSchema.index({ resource: 1, action: 1 });

// Index for tenant
permissionSchema.index({ tenantId: 1 });

// Index for category
permissionSchema.index({ category: 1 });

// Index for non-deprecated permissions
permissionSchema.index({ deprecatedAt: 1 });

export const Permission = model<IPermission>('Permission', permissionSchema);
```

### AuditLog Schema

```typescript
// src/modules/audit/models/auditLog.ts

import { Schema, model, Document } from 'mongoose';

interface IAuditLog extends Document {
  action: string;
  actionType: 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN';
  resource: string;
  resourceId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  tenantId?: Schema.Types.ObjectId;
  before?: Record<string, any>;
  after?: Record<string, any>;
  changes?: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;
  ip?: string;
  userAgent?: string;
  statusCode?: number;
  errorMessage?: string;
  timestamp: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    action: {
      type: String,
      required: true,
      uppercase: true
    },
    actionType: {
      type: String,
      enum: ['CREATE', 'UPDATE', 'DELETE', 'ASSIGN'],
      required: true
    },
    resource: {
      type: String,
      required: true,
      lowercase: true
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      sparse: true
    },
    before: {
      type: Schema.Types.Mixed,
      default: null
    },
    after: {
      type: Schema.Types.Mixed,
      default: null
    },
    changes: {
      type: [
        {
          field: String,
          oldValue: Schema.Types.Mixed,
          newValue: Schema.Types.Mixed
        }
      ],
      default: []
    },
    ip: String,
    userAgent: String,
    statusCode: Number,
    errorMessage: String,
    timestamp: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true
    }
  },
  {
    collection: 'auditlogs'
  }
);

// Indexes for audit queries
auditLogSchema.index({ resource: 1, resourceId: 1, timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ tenantId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

// TTL index - Auto-delete logs older than 90 days (configurable)
auditLogSchema.index(
  { timestamp: 1 },
  { expireAfterSeconds: 90 * 24 * 60 * 60 }
);

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);
```

---

## Database Collections

### Collection: roles

```javascript
db.createCollection('roles', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'description', 'permissions', 'isBuiltIn', 'createdBy'],
      properties: {
        _id: { bsonType: 'objectId' },
        name: { bsonType: 'string' },
        slug: { bsonType: 'string' },
        description: { bsonType: 'string' },
        permissions: {
          bsonType: 'array',
          items: { bsonType: 'string' }
        },
        tenantId: { bsonType: 'objectId' },
        priority: { bsonType: 'int' },
        inheritsFrom: {
          bsonType: 'array',
          items: { bsonType: 'objectId' }
        },
        isBuiltIn: { bsonType: 'bool' },
        isActive: { bsonType: 'bool' },
        metadata: { bsonType: 'object' },
        createdBy: { bsonType: 'objectId' },
        updatedBy: { bsonType: 'objectId' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Create indexes
db.roles.createIndex({ name: 1, tenantId: 1 }, { unique: true });
db.roles.createIndex({ tenantId: 1, isActive: 1 });
db.roles.createIndex({ inheritsFrom: 1 });
db.roles.createIndex({ priority: 1 });
```

### Collection: permissions

```javascript
db.createCollection('permissions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'resource', 'action', 'description', 'isSystem'],
      properties: {
        _id: { bsonType: 'objectId' },
        name: { bsonType: 'string' },
        resource: { bsonType: 'string' },
        action: { bsonType: 'string' },
        description: { bsonType: 'string' },
        category: { bsonType: 'string' },
        tenantId: { bsonType: 'objectId' },
        isSystem: { bsonType: 'bool' },
        deprecatedAt: { bsonType: 'date' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

db.permissions.createIndex({ resource: 1, action: 1 });
db.permissions.createIndex({ name: 1 }, { unique: true });
db.permissions.createIndex({ tenantId: 1 });
db.permissions.createIndex({ category: 1 });
```

### Collection: auditlogs

```javascript
db.createCollection('auditlogs', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['action', 'actionType', 'resource', 'resourceId', 'userId', 'timestamp'],
      properties: {
        _id: { bsonType: 'objectId' },
        action: { bsonType: 'string' },
        actionType: { bsonType: 'string' },
        resource: { bsonType: 'string' },
        resourceId: { bsonType: 'objectId' },
        userId: { bsonType: 'objectId' },
        tenantId: { bsonType: 'objectId' },
        before: { bsonType: 'object' },
        after: { bsonType: 'object' },
        changes: { bsonType: 'array' },
        ip: { bsonType: 'string' },
        userAgent: { bsonType: 'string' },
        statusCode: { bsonType: 'int' },
        errorMessage: { bsonType: 'string' },
        timestamp: { bsonType: 'date' }
      }
    }
  }
});

db.auditlogs.createIndex({ resource: 1, resourceId: 1, timestamp: -1 });
db.auditlogs.createIndex({ userId: 1, timestamp: -1 });
db.auditlogs.createIndex({ tenantId: 1, timestamp: -1 });
db.auditlogs.createIndex({ action: 1, timestamp: -1 });
db.auditlogs.createIndex({ timestamp: 1 }, { expireAfterSeconds: 7776000 });
```

---

## Indexes & Optimization

### Index Strategy

| Collection | Index Fields | Type | Purpose |
|-----------|--------------|------|---------|
| roles | name, tenantId | Unique | Fast role lookup per tenant |
| roles | tenantId, isActive | Compound | Tenant queries |
| roles | inheritsFrom | Single | Role hierarchy resolution |
| roles | priority | Single | Role sorting by hierarchy |
| permissions | resource, action | Compound | Resource-action lookups |
| permissions | name | Unique | Fast permission lookup |
| permissions | tenantId | Single | Tenant-scoped permissions |
| permissions | category | Single | Category filtering |
| auditlogs | resource, resourceId, timestamp | Compound | Activity history |
| auditlogs | userId, timestamp | Compound | User activity |
| auditlogs | tenantId, timestamp | Compound | Tenant activity |
| auditlogs | timestamp | TTL | Auto-cleanup old logs |

### Performance Optimization Tips

```typescript
// 1. Use lean() for read-only queries
const roles = await Role.find({ tenantId }).lean();

// 2. Select only needed fields
const roles = await Role.find({}, 'name permissions');

// 3. Cache frequently accessed data
const cachedRoles = new Map();

// 4. Use aggregation for complex queries
const permissionStats = await Role.aggregate([
  { $match: { tenantId: ObjectId(tenantId) } },
  { $group: { _id: null, count: { $sum: 1 } } }
]);

// 5. Batch operations
await Role.insertMany(rolesArray, { ordered: false });
```

---

## Migration Strategy

### Migration 1: Add Fields to User Collection

```typescript
// Migration file: src/database/migrations/001-add-permissions-to-users.ts

import { MongoClient, Db } from 'mongodb';

export async function up(db: Db) {
  console.log('Migration 001: Adding permission fields to users collection...');

  // Add customPermissions and deniedPermissions fields
  await db.collection('users').updateMany(
    {},
    {
      $set: {
        customPermissions: [],
        deniedPermissions: []
      }
    }
  );

  console.log('✓ Added permission fields to all users');
}

export async function down(db: Db) {
  console.log('Rollback 001: Removing permission fields from users...');

  await db.collection('users').updateMany(
    {},
    {
      $unset: {
        customPermissions: '',
        deniedPermissions: ''
      }
    }
  );

  console.log('✓ Removed permission fields');
}
```

### Migration 2: Create Role & Permission Collections

```typescript
// Migration file: src/database/migrations/002-create-role-permission-collections.ts

import { MongoClient, Db } from 'mongodb';

export async function up(db: Db) {
  console.log('Migration 002: Creating roles and permissions collections...');

  // Create roles collection with validation
  try {
    await db.createCollection('roles', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['name', 'description', 'permissions', 'isBuiltIn', 'createdBy'],
          properties: {
            name: { bsonType: 'string' },
            permissions: { bsonType: 'array' },
            isBuiltIn: { bsonType: 'bool' }
          }
        }
      }
    });

    // Create indexes
    await db.collection('roles').createIndex({ name: 1, tenantId: 1 }, { unique: true });
    await db.collection('roles').createIndex({ tenantId: 1, isActive: 1 });

    console.log('✓ Created roles collection');
  } catch (error: any) {
    if (error.codeName !== 'NamespaceExists') throw error;
  }

  // Create permissions collection
  try {
    await db.createCollection('permissions');

    await db.collection('permissions').createIndex({ name: 1 }, { unique: true });
    await db.collection('permissions').createIndex({ resource: 1, action: 1 });

    console.log('✓ Created permissions collection');
  } catch (error: any) {
    if (error.codeName !== 'NamespaceExists') throw error;
  }

  // Create audit logs collection
  try {
    await db.createCollection('auditlogs');

    await db.collection('auditlogs').createIndex(
      { timestamp: 1 },
      { expireAfterSeconds: 7776000 }
    );

    console.log('✓ Created auditlogs collection');
  } catch (error: any) {
    if (error.codeName !== 'NamespaceExists') throw error;
  }
}

export async function down(db: Db) {
  console.log('Rollback 002: Dropping collections...');

  await db.collection('roles').drop().catch(() => {});
  await db.collection('permissions').drop().catch(() => {});
  await db.collection('auditlogs').drop().catch(() => {});

  console.log('✓ Dropped collections');
}
```

### Migration 3: Seed Default Data

```typescript
// Migration file: src/database/migrations/003-seed-default-roles-permissions.ts

export async function up(db: Db) {
  console.log('Migration 003: Seeding default roles and permissions...');

  // Define all system permissions
  const permissions = [
    // User management
    { name: 'users.create', resource: 'users', action: 'create', description: 'Create new user', isSystem: true },
    { name: 'users.read', resource: 'users', action: 'read', description: 'View user details', isSystem: true },
    { name: 'users.update', resource: 'users', action: 'update', description: 'Update user', isSystem: true },
    { name: 'users.delete', resource: 'users', action: 'delete', description: 'Delete user', isSystem: true },
    { name: 'users.manage_roles', resource: 'users', action: 'manage', description: 'Assign roles to users', isSystem: true },

    // Product management
    { name: 'products.create', resource: 'products', action: 'create', description: 'Create product', isSystem: true },
    { name: 'products.read', resource: 'products', action: 'read', description: 'View product', isSystem: true },
    { name: 'products.update', resource: 'products', action: 'update', description: 'Update product', isSystem: true },
    { name: 'products.delete', resource: 'products', action: 'delete', description: 'Delete product', isSystem: true },

    // Audit & Reports
    { name: 'audit.read', resource: 'audit', action: 'read', description: 'View audit logs', isSystem: true },
    { name: 'reports.read', resource: 'reports', action: 'read', description: 'View reports', isSystem: true },
    { name: 'reports.export', resource: 'reports', action: 'create', description: 'Export reports', isSystem: true }
  ];

  await db.collection('permissions').insertMany(permissions);
  console.log(`✓ Created ${permissions.length} system permissions`);

  // Define built-in roles
  const roles = [
    {
      name: 'super_admin',
      slug: 'super_admin',
      description: 'System administrator with all permissions',
      permissions: ['*'],
      priority: 0,
      isBuiltIn: true,
      isActive: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'tenant_admin',
      slug: 'tenant_admin',
      description: 'Tenant administrator',
      permissions: [
        'users.create', 'users.read', 'users.update', 'users.delete', 'users.manage_roles',
        'products.create', 'products.read', 'products.update', 'products.delete',
        'audit.read', 'reports.read', 'reports.export'
      ],
      priority: 1,
      isBuiltIn: true,
      isActive: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'staff',
      slug: 'staff',
      description: 'Staff member',
      permissions: [
        'users.read', 'users.update',
        'products.create', 'products.read', 'products.update',
        'reports.read', 'reports.export'
      ],
      priority: 2,
      isBuiltIn: true,
      isActive: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'user',
      slug: 'user',
      description: 'Regular user',
      permissions: [
        'users.read',
        'products.read'
      ],
      priority: 4,
      isBuiltIn: true,
      isActive: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  await db.collection('roles').insertMany(roles);
  console.log(`✓ Created ${roles.length} built-in roles`);
}

export async function down(db: Db) {
  console.log('Rollback 003: Clearing seed data...');

  await db.collection('permissions').deleteMany({ isSystem: true });
  await db.collection('roles').deleteMany({ isBuiltIn: true });

  console.log('✓ Cleared seed data');
}
```

---

## Seed Data

### Default System Permissions

```typescript
const DEFAULT_PERMISSIONS = [
  // User Management
  { name: 'users.create', resource: 'users', action: 'create', description: 'Create new user', isSystem: true },
  { name: 'users.read', resource: 'users', action: 'read', description: 'View user details', isSystem: true },
  { name: 'users.update', resource: 'users', action: 'update', description: 'Update user', isSystem: true },
  { name: 'users.delete', resource: 'users', action: 'delete', description: 'Delete user', isSystem: true },
  { name: 'users.manage_roles', resource: 'users', action: 'manage', description: 'Assign roles to users', isSystem: true },

  // Role Management
  { name: 'roles.create', resource: 'roles', action: 'create', description: 'Create role', isSystem: true },
  { name: 'roles.read', resource: 'roles', action: 'read', description: 'View roles', isSystem: true },
  { name: 'roles.update', resource: 'roles', action: 'update', description: 'Update role', isSystem: true },
  { name: 'roles.delete', resource: 'roles', action: 'delete', description: 'Delete role', isSystem: true },
  { name: 'roles.manage', resource: 'roles', action: 'manage', description: 'Manage roles', isSystem: true },

  // Product Management
  { name: 'products.create', resource: 'products', action: 'create', description: 'Create product', isSystem: true },
  { name: 'products.read', resource: 'products', action: 'read', description: 'View product', isSystem: true },
  { name: 'products.update', resource: 'products', action: 'update', description: 'Update product', isSystem: true },
  { name: 'products.delete', resource: 'products', action: 'delete', description: 'Delete product', isSystem: true },

  // Audit & Reports
  { name: 'audit.read', resource: 'audit', action: 'read', description: 'View audit logs', isSystem: true },
  { name: 'reports.read', resource: 'reports', action: 'read', description: 'View reports', isSystem: true },
  { name: 'reports.export', resource: 'reports', action: 'create', description: 'Export reports', isSystem: true }
];
```

### Default Built-In Roles

```typescript
const DEFAULT_ROLES = [
  {
    name: 'super_admin',
    description: 'System administrator with all permissions',
    permissions: ['*'],
    priority: 0,
    isBuiltIn: true
  },
  {
    name: 'tenant_admin',
    description: 'Tenant administrator',
    permissions: [
      'users.*', 'roles.*', 'products.*', 'audit.read', 'reports.*'
    ],
    priority: 1,
    isBuiltIn: true
  },
  {
    name: 'staff',
    description: 'Staff member with limited permissions',
    permissions: [
      'users.read', 'users.update',
      'products.*',
      'reports.read', 'reports.export',
      'audit.read'
    ],
    priority: 2,
    isBuiltIn: true
  },
  {
    name: 'vendor',
    description: 'Vendor/seller user',
    permissions: [
      'users.read', 'users.update',
      'products.create', 'products.read', 'products.update'
    ],
    priority: 3,
    isBuiltIn: true
  },
  {
    name: 'user',
    description: 'Regular authenticated user',
    permissions: [
      'users.read',
      'products.read'
    ],
    priority: 4,
    isBuiltIn: true
  },
  {
    name: 'customer',
    description: 'Customer user',
    permissions: [
      'users.read',
      'products.read',
      'orders.create', 'orders.read'
    ],
    priority: 5,
    isBuiltIn: true
  }
];
```

---

## Relationships & Constraints

### Entity Relationships

```
User (N) ──→ (1) Role
  ├─ role: ObjectId → Role._id
  ├─ customPermissions: [String] → Permission.name
  └─ deniedPermissions: [String] → Permission.name

Role (N) ──→ (M) Permission
  └─ permissions: [String] → Permission.name

Role (N) ──→ (M) Role (Self-reference)
  └─ inheritsFrom: [ObjectId] → Role._id

Role (1) ──→ (N) AuditLog
  └─ resourceId: ObjectId (when resource = 'role')

Permission (1) ──→ (N) AuditLog
  └─ resourceId: ObjectId (when resource = 'permission')
```

### Constraints & Rules

```typescript
// Role Constraints
- Built-in roles cannot be deleted (checked in pre-delete hook)
- Role names must be unique per tenant (compound unique index)
- Role priority must be positive number
- Permissions array cannot be empty

// Permission Constraints
- Permission names must be globally unique
- Permission format: {resource}.{action}
- System permissions cannot be deleted
- Only valid actions: create, read, update, delete, execute, manage

// User Constraints
- User role must reference existing role
- customPermissions must reference existing permissions
- deniedPermissions must reference existing permissions
- Cannot deny permission if user doesn't have it

// AuditLog Constraints
- Timestamp immutable after creation
- Action must be one of: CREATE, UPDATE, DELETE, ASSIGN
- Resource must not be empty
- Logs auto-expire after 90 days (TTL index)
```

---

## Query Examples

### Find all permissions for a resource

```typescript
const userPermissions = await Permission.find({ resource: 'users' });
```

### Get user's effective permissions (with inheritance)

```typescript
const user = await User.findById(userId).populate('role');
const role = user.role;

// Get role permissions
const rolePermissions = role.permissions;

// Get inherited permissions
let inheritedPermissions = [];
if (role.inheritsFrom && role.inheritsFrom.length > 0) {
  const parentRoles = await Role.find({ _id: { $in: role.inheritsFrom } });
  inheritedPermissions = parentRoles.flatMap(r => r.permissions);
}

// Get custom permissions
const customPermissions = user.customPermissions || [];

// Combine and remove denied
const effective = [
  ...new Set([...rolePermissions, ...inheritedPermissions, ...customPermissions])
].filter(p => !user.deniedPermissions.includes(p));
```

### Get tenant audit history

```typescript
const auditHistory = await AuditLog.find({
  tenantId: ObjectId(tenantId),
  timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
}).sort({ timestamp: -1 }).limit(100);
```

---

**Document Version**: 1.0
**Date**: 2026-05-06
**Status**: PLANNING PHASE - Part 3 of 5 Role Management Planning Documents
