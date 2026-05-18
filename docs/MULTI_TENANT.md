# Multi-Tenant Implementation Guide

## Overview

This application implements a **separate database per tenant** multi-tenancy strategy, providing maximum data isolation and security for B2B SaaS applications.

## Multi-Tenancy Strategies Comparison

### 1. Shared Database, Shared Schema (NOT USED)
**Pros:**
- Simplest to implement
- Most cost-effective
- Easy backups

**Cons:**
- Risk of data leakage
- Complex queries with tenant filtering
- Difficult to scale individual tenants
- Hard to meet compliance requirements

### 2. Shared Database, Separate Schema (NOT USED)
**Pros:**
- Better isolation than shared schema
- Moderate cost
- Can backup per tenant

**Cons:**
- Schema migration complexity
- Limited by single database resources
- Still some data leakage risk

### 3. Separate Database Per Tenant (✅ CURRENT IMPLEMENTATION)
**Pros:**
- **Maximum data isolation**
- **Easy tenant-specific backups**
- **Scalable per tenant**
- **Meets strict compliance**
- **No query overhead for filtering**

**Cons:**
- More complex connection management
- Higher infrastructure cost at scale
- Schema migrations across databases

## Implementation Details

### Tenant Manager

The `TenantManager` class handles all database connections for tenants:

```typescript
// Get tenant-specific connection
const connection = await tenantManager.getTenantConnection('tenant-123');

// Use tenant model
const TenantUser = connection.model('User', userSchema);
const users = await TenantUser.find();
```

### Database Naming Convention

```
Master Database: enterprise_api_master
Tenant Databases: tenant_{tenant_id}

Examples:
- tenant_abc123def456
- tenant_xyz789ghi012
```

### Connection Pooling

Each tenant database maintains its own connection pool:

```
Master DB Pool:
├─ maxPoolSize: 10
└─ minPoolSize: 5

Tenant DB Pool (per tenant):
├─ maxPoolSize: 10
└─ minPoolSize: 2
```

## Tenant Provisioning Flow

### Automatic Provisioning

```
1. New tenant registers
   ↓
2. Create tenant record in master DB
   ↓
3. Generate unique tenant ID
   ↓
4. Create new database: tenant_{id}
   ↓
5. Initialize default collections
   ↓
6. Set up indexes
   ↓
7. Create admin user in tenant DB
   ↓
8. Return tenant credentials
```

### Manual Provisioning

```typescript
// Manually provision a tenant
await tenantManager.provisionTenant('tenant-123');

// This creates:
// - Database: tenant_tenant-123
// - Collections: users, settings
// - Indexes on key fields
```

## Tenant Identification

### How Tenants are Identified

1. **JWT Token** (Primary method)
   ```typescript
   // JWT payload includes tenantId
   {
     userId: "user-123",
     email: "user@example.com",
     role: "user",
     tenantId: "tenant-abc"  // ← Tenant identification
   }
   ```

2. **Subdomain** (Alternative method)
   ```
   https://acme.yourdomain.com → tenant: acme
   https://widgets.yourdomain.com → tenant: widgets
   ```

3. **Custom Header** (API clients)
   ```
   X-Tenant-ID: tenant-abc
   ```

### Tenant Extraction Middleware

```typescript
// Extract tenant from request
export const extractTenant = (req, res, next) => {
  let tenantId;

  // 1. From JWT token (authenticated users)
  if (req.user?.tenantId) {
    tenantId = req.user.tenantId;
  }

  // 2. From subdomain
  else if (req.subdomains.length > 0) {
    tenantId = req.subdomains[0];
  }

  // 3. From custom header
  else if (req.headers['x-tenant-id']) {
    tenantId = req.headers['x-tenant-id'];
  }

  req.tenantId = tenantId;
  next();
};
```

## Data Access Patterns

### Master Database Access

For global operations (tenant management, super admin):

```typescript
import Tenant from '@modules/tenants/models/Tenant';

// List all tenants (super admin only)
const tenants = await Tenant.find();

// Get specific tenant
const tenant = await Tenant.findOne({ slug: 'acme' });
```

### Tenant Database Access

For tenant-specific operations:

```typescript
import tenantManager from '@database/tenantManager';
import { userSchema } from '@modules/users/models/User';

// Get tenant connection
const connection = await tenantManager.getTenantConnection(tenantId);

// Access tenant data
const User = connection.model('User', userSchema);
const users = await User.find({ isActive: true });
```

### Repository Pattern (Recommended)

```typescript
class UserRepository {
  async findByEmail(tenantId: string, email: string) {
    const connection = await tenantManager.getTenantConnection(tenantId);
    const User = connection.model('User', userSchema);
    return await User.findOne({ email });
  }

  async create(tenantId: string, userData: any) {
    const connection = await tenantManager.getTenantConnection(tenantId);
    const User = connection.model('User', userSchema);
    return await User.create(userData);
  }
}
```

## Tenant Isolation Enforcement

### Middleware for Tenant Verification

```typescript
export const verifyTenantAccess = (req, res, next) => {
  // Super admin can access all tenants
  if (req.user.role === 'super_admin') {
    return next();
  }

  // Regular users must match tenant
  const requestedTenant = req.params.tenantId || req.body.tenantId;

  if (req.user.tenantId !== requestedTenant) {
    throw new ForbiddenError('Access denied to this tenant');
  }

  next();
};
```

### Usage in Routes

```typescript
router.get(
  '/tenants/:tenantId/users',
  protect,              // Authenticate
  verifyTenantAccess,   // Verify tenant access
  userController.list
);
```

## Schema Management

### Schema Versioning

All tenants share the same schema version:

```typescript
// Track schema versions
interface SchemaVersion {
  version: string;
  appliedAt: Date;
  description: string;
}
```

### Migrations Across Tenants

```typescript
async function runMigrationForAllTenants(migration: Migration) {
  const tenants = await Tenant.find({ isActive: true });

  for (const tenant of tenants) {
    try {
      await runMigration(tenant.id, migration);
      logger.info(`Migration completed for tenant: ${tenant.id}`);
    } catch (error) {
      logger.error(`Migration failed for tenant: ${tenant.id}`, error);
    }
  }
}
```

## Tenant Lifecycle

### Creating a Tenant

```typescript
// 1. Create tenant in master DB
const tenant = await Tenant.create({
  name: 'Acme Corp',
  slug: 'acme',
  adminEmail: 'admin@acme.com',
  plan: 'premium',
});

// 2. Provision tenant database
await tenantManager.provisionTenant(tenant.id);

// 3. Create admin user
const connection = await tenantManager.getTenantConnection(tenant.id);
const User = connection.model('User', userSchema);
await User.create({
  email: 'admin@acme.com',
  role: 'tenant_admin',
  ...
});
```

### Suspending a Tenant

```typescript
// Update tenant status
await Tenant.findByIdAndUpdate(tenantId, {
  status: 'suspended'
});

// Close database connection
await tenantManager.closeTenantConnection(tenantId);
```

### Deleting a Tenant (DANGEROUS!)

```typescript
async function deleteTenant(tenantId: string) {
  // 1. Delete tenant database
  await tenantManager.deleteTenantDatabase(tenantId);

  // 2. Delete tenant record
  await Tenant.findByIdAndDelete(tenantId);

  // 3. Clean up S3 files (if any)
  await deleteAllTenantFiles(tenantId);

  logger.warn(`Tenant deleted: ${tenantId}`);
}
```

## Backup & Recovery

### Per-Tenant Backup

```bash
# Backup specific tenant
mongodump --db=tenant_abc123 --out=/backup/tenant_abc123

# Restore specific tenant
mongorestore --db=tenant_abc123 /backup/tenant_abc123
```

### Automated Backup Script

```typescript
async function backupTenant(tenantId: string) {
  const dbName = `tenant_${tenantId}`;
  const backupPath = `/backup/${dbName}_${Date.now()}`;

  exec(`mongodump --db=${dbName} --out=${backupPath}`, (err) => {
    if (err) {
      logger.error(`Backup failed for ${tenantId}`, err);
    } else {
      logger.info(`Backup completed for ${tenantId}`);
    }
  });
}
```

## Performance Considerations

### Connection Caching

```typescript
// Connections are cached automatically
const conn1 = await tenantManager.getTenantConnection('tenant-123');
const conn2 = await tenantManager.getTenantConnection('tenant-123');
// conn1 === conn2 (same connection reused)
```

### Lazy Connection Creation

Connections are created only when needed:

```typescript
// Connection created on first access
const connection = await tenantManager.getTenantConnection('new-tenant');
// Subsequent calls reuse the connection
```

### Connection Cleanup

```typescript
// Close inactive connections (run periodically)
setInterval(async () => {
  const inactiveTenants = getInactiveTenants();
  for (const tenantId of inactiveTenants) {
    await tenantManager.closeTenantConnection(tenantId);
  }
}, 60000); // Every minute
```

## Testing Multi-Tenancy

### Unit Tests

```typescript
describe('Tenant Manager', () => {
  it('should create separate databases for different tenants', async () => {
    const conn1 = await tenantManager.getTenantConnection('tenant-1');
    const conn2 = await tenantManager.getTenantConnection('tenant-2');

    expect(conn1.db.databaseName).toBe('tenant_tenant-1');
    expect(conn2.db.databaseName).toBe('tenant_tenant-2');
  });
});
```

### Integration Tests

```typescript
describe('Tenant Isolation', () => {
  it('should not allow cross-tenant data access', async () => {
    // Create user in tenant-1
    const user1 = await createUser('tenant-1', userData);

    // Try to access from tenant-2
    const user = await findUserInTenant('tenant-2', user1.email);

    expect(user).toBeNull();
  });
});
```

## Best Practices

### ✅ DO
- Always verify tenant access in controllers
- Use connection pooling efficiently
- Implement tenant-specific logging
- Monitor per-tenant metrics
- Regular tenant database backups
- Test cross-tenant isolation

### ❌ DON'T
- Don't hard-code tenant IDs
- Don't share connections between tenants
- Don't skip tenant validation
- Don't perform cross-tenant queries
- Don't forget to close unused connections
- Don't store tenant data in master DB

## Scaling Strategies

### Horizontal Scaling

```
Load Balancer
├─ App Instance 1 → Tenant Pool 1
├─ App Instance 2 → Tenant Pool 2
└─ App Instance 3 → Tenant Pool 3
```

### Database Sharding

For very large deployments:

```
MongoDB Cluster
├─ Shard 1: Tenants A-G
├─ Shard 2: Tenants H-N
└─ Shard 3: Tenants O-Z
```

### Dedicated Infrastructure for Large Tenants

```
Standard Tenants → Shared MongoDB Cluster
Enterprise Tenants → Dedicated MongoDB Instance
```

## Monitoring

### Metrics to Track

- Active tenant connections
- Database size per tenant
- Query performance per tenant
- API usage per tenant
- Failed authentication attempts per tenant

### Alerts

```typescript
// Alert if tenant DB exceeds size limit
if (dbSize > tenant.plan.maxStorage) {
  sendAlert('Tenant storage exceeded', {
    tenantId,
    current: dbSize,
    limit: tenant.plan.maxStorage
  });
}
```

## Compliance & Security

### Data Residency

Store tenant metadata for compliance:

```typescript
{
  tenantId: 'tenant-123',
  dataResidency: 'EU',
  gdprCompliant: true,
  encryptionEnabled: true
}
```

### Data Encryption

- Encryption at rest (MongoDB encryption)
- Encryption in transit (TLS/SSL)
- Field-level encryption for sensitive data

### Audit Logging

```typescript
// Log all tenant database access
auditLogger.log({
  tenantId,
  userId,
  action: 'READ',
  resource: 'users',
  timestamp: new Date()
});
```
