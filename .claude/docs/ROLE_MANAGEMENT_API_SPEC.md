# Role Management - API Specifications

**Date**: 2026-05-06
**Version**: 1.0
**Base URL**: `/api/v1`
**Authentication**: JWT Bearer Token

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Role Management Endpoints](#role-management-endpoints)
4. [Permission Management Endpoints](#permission-management-endpoints)
5. [User Role & Permission Endpoints](#user-role--permission-endpoints)
6. [Audit Log Endpoints](#audit-log-endpoints)
7. [Error Handling](#error-handling)
8. [Response Formats](#response-formats)

---

## Overview

### API Versioning

All endpoints use API v1 (`/api/v1`). Backward compatibility will be maintained within major versions.

### Rate Limiting

- General API: 100 requests per 15 minutes
- Authentication: 5 attempts per 15 minutes
- Role Creation: 20 per hour

---

## Authentication & Authorization

All endpoints require JWT Bearer Token in Authorization header:

```http
Authorization: Bearer {accessToken}
```

Some endpoints require specific permissions:

```
roles.create       - Create new role
roles.read         - View roles and permissions
roles.update       - Edit role
roles.delete       - Delete role
users.manage_roles - Assign roles to users
users.read         - View user details
audit.read         - View audit logs
```

---

## Role Management Endpoints

### 1. Create Role

**Endpoint**: `POST /roles`

**Permission Required**: `roles.create`

**Request**:

```http
POST /api/v1/roles HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "editor",
  "description": "Can create and edit content",
  "permissions": [
    "posts.create",
    "posts.read",
    "posts.update",
    "media.upload"
  ],
  "tenantId": "tenant-123",
  "inheritsFrom": ["user"]
}
```

**Parameters**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Role name (lowercase, 2-50 chars) |
| description | string | Yes | Human-readable description |
| permissions | string[] | Yes | Array of permission names |
| tenantId | ObjectId | No | Tenant scope (null = global) |
| inheritsFrom | ObjectId[] | No | Parent roles to inherit from |

**Response** (201 Created):

```json
{
  "success": true,
  "data": {
    "_id": "role-123",
    "name": "editor",
    "slug": "editor",
    "description": "Can create and edit content",
    "permissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload"
    ],
    "tenantId": "tenant-123",
    "priority": 100,
    "inheritsFrom": [],
    "isBuiltIn": false,
    "isActive": true,
    "createdBy": "user-456",
    "createdAt": "2026-05-06T10:00:00Z",
    "updatedAt": "2026-05-06T10:00:00Z"
  }
}
```

**Error Responses**:

```http
400 Bad Request
{
  "success": false,
  "error": "Role name already exists"
}

403 Forbidden
{
  "success": false,
  "error": "Insufficient permissions to create role"
}

422 Unprocessable Entity
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "name": "Name must be between 2 and 50 characters"
  }
}
```

---

### 2. List Roles

**Endpoint**: `GET /roles`

**Permission Required**: `roles.read`

**Query Parameters**:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number (pagination) |
| limit | number | 10 | Results per page (1-100) |
| tenantId | string | - | Filter by tenant |
| search | string | - | Search by name |
| includeBuiltIn | boolean | true | Include built-in roles |
| sort | string | -updatedAt | Sort field (prefix - for desc) |

**Request**:

```http
GET /api/v1/roles?page=1&limit=10&tenantId=tenant-123 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": [
    {
      "_id": "role-1",
      "name": "super_admin",
      "description": "System administrator",
      "permissions": ["*"],
      "priority": 0,
      "isBuiltIn": true,
      "isActive": true,
      "createdAt": "2026-01-01T00:00:00Z"
    },
    {
      "_id": "role-123",
      "name": "editor",
      "description": "Can edit content",
      "permissions": [
        "posts.create",
        "posts.read",
        "posts.update"
      ],
      "priority": 100,
      "isBuiltIn": false,
      "isActive": true,
      "createdAt": "2026-05-06T10:00:00Z"
    }
  ],
  "pagination": {
    "total": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### 3. Get Role Details

**Endpoint**: `GET /roles/:roleId`

**Permission Required**: `roles.read`

**Request**:

```http
GET /api/v1/roles/role-123 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "role-123",
    "name": "editor",
    "slug": "editor",
    "description": "Can create and edit content",
    "permissions": [
      "posts.create",
      "posts.read",
      "posts.update"
    ],
    "inheritsFrom": [
      "role-user"
    ],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "profile.read",
      "profile.update"
    ],
    "priority": 100,
    "isBuiltIn": false,
    "isActive": true,
    "createdBy": "user-456",
    "createdAt": "2026-05-06T10:00:00Z",
    "updatedAt": "2026-05-06T10:00:00Z"
  }
}
```

---

### 4. Update Role

**Endpoint**: `PUT /roles/:roleId`

**Permission Required**: `roles.update`

**Request**:

```http
PUT /api/v1/roles/role-123 HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "description": "Updated description",
  "permissions": [
    "posts.create",
    "posts.read",
    "posts.update",
    "posts.delete"
  ],
  "priority": 95
}
```

**Parameters**: Same as Create Role (except name is read-only)

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "role-123",
    "name": "editor",
    "description": "Updated description",
    "permissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "posts.delete"
    ],
    "priority": 95,
    "updatedAt": "2026-05-06T11:00:00Z"
  }
}
```

---

### 5. Delete Role

**Endpoint**: `DELETE /roles/:roleId`

**Permission Required**: `roles.delete`

**Restrictions**:
- Cannot delete built-in roles
- Cannot delete roles with active users

**Request**:

```http
DELETE /api/v1/roles/role-123 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (204 No Content):

```http
HTTP/1.1 204 No Content
```

**Error Responses**:

```http
400 Bad Request
{
  "success": false,
  "error": "Cannot delete built-in role"
}

409 Conflict
{
  "success": false,
  "error": "Cannot delete role - 5 users still have this role"
}
```

---

### 6. Assign Permissions to Role

**Endpoint**: `POST /roles/:roleId/permissions`

**Permission Required**: `roles.manage` or `roles.update`

**Request**:

```http
POST /api/v1/roles/role-123/permissions HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "permissions": [
    "users.create",
    "users.delete"
  ],
  "action": "add"
}
```

**Parameters**:

| Field | Type | Options | Description |
|-------|------|---------|-------------|
| permissions | string[] | - | Permission names to add/remove |
| action | string | add, remove, replace | Operation type |

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "role-123",
    "name": "editor",
    "permissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "users.create",
      "users.delete"
    ],
    "permissionsAdded": ["users.create", "users.delete"],
    "updatedAt": "2026-05-06T11:00:00Z"
  }
}
```

---

### 7. Get Role Hierarchy

**Endpoint**: `GET /roles/:roleId/hierarchy`

**Permission Required**: `roles.read`

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "role-123",
    "name": "editor",
    "hierarchy": {
      "direct": [
        {
          "_id": "role-user",
          "name": "user"
        }
      ],
      "inherited": [
        {
          "level": 1,
          "role": {
            "_id": "role-user",
            "name": "user"
          }
        }
      ],
      "permissionsFromParents": [
        "profile.read",
        "profile.update"
      ]
    }
  }
}
```

---

## Permission Management Endpoints

### 1. List All Permissions

**Endpoint**: `GET /permissions`

**Permission Required**: `permissions.read` or `roles.read`

**Query Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Results per page |
| resource | string | Filter by resource (e.g., 'users') |
| action | string | Filter by action (e.g., 'create') |
| category | string | Filter by category |
| includeDeprecated | boolean | Include deprecated permissions |

**Request**:

```http
GET /api/v1/permissions?resource=users&page=1 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": [
    {
      "_id": "perm-1",
      "name": "users.create",
      "resource": "users",
      "action": "create",
      "description": "Create new user",
      "category": "user_management",
      "isSystem": true,
      "createdAt": "2026-01-01T00:00:00Z"
    },
    {
      "_id": "perm-2",
      "name": "users.read",
      "resource": "users",
      "action": "read",
      "description": "View user details",
      "category": "user_management",
      "isSystem": true,
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

---

### 2. Get Permissions by Resource

**Endpoint**: `GET /permissions/resource/:resource`

**Permission Required**: `permissions.read`

**Request**:

```http
GET /api/v1/permissions/resource/users HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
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
}
```

---

### 3. Get Permission Details

**Endpoint**: `GET /permissions/:permissionId`

**Permission Required**: `permissions.read`

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "perm-1",
    "name": "users.create",
    "resource": "users",
    "action": "create",
    "description": "Create new user account",
    "category": "user_management",
    "isSystem": true,
    "usedInRoles": 8,
    "createdAt": "2026-01-01T00:00:00Z"
  }
}
```

---

## User Role & Permission Endpoints

### 1. Assign Role to User

**Endpoint**: `PUT /users/:userId/role`

**Permission Required**: `users.manage_roles`

**Request**:

```http
PUT /api/v1/users/user-456/role HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "roleId": "role-editor",
  "reason": "Promoted to editor"
}
```

**Parameters**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| roleId | ObjectId | Yes | Role to assign |
| reason | string | No | Audit reason |

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "user-456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "editor",
    "customPermissions": [],
    "deniedPermissions": [],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload"
    ],
    "updatedAt": "2026-05-06T11:00:00Z"
  }
}
```

---

### 2. Get User Permissions

**Endpoint**: `GET /users/:userId/permissions`

**Permission Required**: `users.read` or own user

**Request**:

```http
GET /api/v1/users/user-456/permissions HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "userId": "user-456",
    "role": "editor",
    "rolePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload"
    ],
    "customPermissions": [
      "users.delete"
    ],
    "deniedPermissions": [
      "posts.delete"
    ],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload",
      "users.delete"
    ],
    "additionalInfo": {
      "inheritedFromRoles": ["user"],
      "permissionCount": 5,
      "deniedCount": 1
    }
  }
}
```

---

### 3. Grant Custom Permission to User

**Endpoint**: `POST /users/:userId/permissions`

**Permission Required**: `users.manage_permissions`

**Request**:

```http
POST /api/v1/users/user-456/permissions HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "permission": "users.delete",
  "reason": "Temporary admin access",
  "expiresAt": "2026-05-13T00:00:00Z"
}
```

**Parameters**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| permission | string | Yes | Permission to grant |
| reason | string | No | Audit reason |
| expiresAt | Date | No | Auto-revoke date |

**Response** (201 Created):

```json
{
  "success": true,
  "data": {
    "_id": "user-456",
    "customPermissions": [
      "users.delete"
    ],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload",
      "users.delete"
    ],
    "permissionGranted": {
      "permission": "users.delete",
      "grantedBy": "user-123",
      "grantedAt": "2026-05-06T11:00:00Z",
      "expiresAt": "2026-05-13T00:00:00Z"
    }
  }
}
```

---

### 4. Revoke Custom Permission from User

**Endpoint**: `DELETE /users/:userId/permissions/:permission`

**Permission Required**: `users.manage_permissions`

**Request**:

```http
DELETE /api/v1/users/user-456/permissions/users.delete HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "user-456",
    "customPermissions": [],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload"
    ],
    "permissionRevoked": "users.delete"
  }
}
```

---

### 5. Deny Permission for User

**Endpoint**: `POST /users/:userId/denied-permissions`

**Permission Required**: `users.manage_permissions`

**Request**:

```http
POST /api/v1/users/user-456/denied-permissions HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "permission": "users.delete",
  "reason": "User restricted from deletion"
}
```

**Response** (201 Created):

```json
{
  "success": true,
  "data": {
    "_id": "user-456",
    "deniedPermissions": [
      "users.delete"
    ],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload"
    ],
    "permissionDenied": "users.delete"
  }
}
```

---

### 6. Remove Denied Permission

**Endpoint**: `DELETE /users/:userId/denied-permissions/:permission`

**Permission Required**: `users.manage_permissions`

**Request**:

```http
DELETE /api/v1/users/user-456/denied-permissions/users.delete HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "user-456",
    "deniedPermissions": [],
    "effectivePermissions": [
      "posts.create",
      "posts.read",
      "posts.update",
      "media.upload",
      "users.delete"
    ]
  }
}
```

---

## Audit Log Endpoints

### 1. Get Audit Logs

**Endpoint**: `GET /audit/logs`

**Permission Required**: `audit.read`

**Query Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Results per page |
| resource | string | Filter by resource type |
| action | string | Filter by action |
| userId | string | Filter by user who made change |
| targetId | string | Filter by affected resource |
| startDate | Date | Filter by date range start |
| endDate | Date | Filter by date range end |
| sort | string | Sort field (-timestamp for latest) |

**Request**:

```http
GET /api/v1/audit/logs?resource=role&action=CREATE&limit=20 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": [
    {
      "_id": "audit-1",
      "action": "ROLE_CREATED",
      "actionType": "CREATE",
      "resource": "role",
      "resourceId": "role-123",
      "userId": "user-456",
      "tenantId": "tenant-123",
      "before": null,
      "after": {
        "name": "editor",
        "permissions": ["posts.create", "posts.read"]
      },
      "ip": "192.168.1.1",
      "timestamp": "2026-05-06T10:00:00Z"
    },
    {
      "_id": "audit-2",
      "action": "ROLE_UPDATED",
      "actionType": "UPDATE",
      "resource": "role",
      "resourceId": "role-123",
      "userId": "user-456",
      "changes": [
        {
          "field": "permissions",
          "oldValue": ["posts.create", "posts.read"],
          "newValue": ["posts.create", "posts.read", "posts.update"]
        }
      ],
      "timestamp": "2026-05-06T11:00:00Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

---

### 2. Get Audit Logs for Specific Resource

**Endpoint**: `GET /audit/logs/:resourceType/:resourceId`

**Permission Required**: `audit.read`

**Request**:

```http
GET /api/v1/audit/logs/role/role-123 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK):

```json
{
  "success": true,
  "data": [
    {
      "_id": "audit-1",
      "action": "ROLE_CREATED",
      "resource": "role",
      "resourceId": "role-123",
      "userId": "user-456",
      "before": null,
      "after": { "name": "editor" },
      "timestamp": "2026-05-06T10:00:00Z"
    },
    {
      "_id": "audit-2",
      "action": "ROLE_UPDATED",
      "resource": "role",
      "resourceId": "role-123",
      "userId": "user-456",
      "changes": [
        {
          "field": "permissions",
          "oldValue": ["posts.create"],
          "newValue": ["posts.create", "posts.read"]
        }
      ],
      "timestamp": "2026-05-06T11:00:00Z"
    }
  ]
}
```

---

### 3. Export Audit Report

**Endpoint**: `GET /audit/export`

**Permission Required**: `audit.read`

**Query Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| format | string | csv, json, pdf |
| startDate | Date | Report start date |
| endDate | Date | Report end date |

**Request**:

```http
GET /api/v1/audit/export?format=csv&startDate=2026-05-01&endDate=2026-05-06 HTTP/1.1
Authorization: Bearer {token}
```

**Response** (200 OK - CSV):

```csv
timestamp,action,resource,resourceId,userId,before,after,ip
2026-05-06T10:00:00Z,ROLE_CREATED,role,role-123,user-456,null,"{...}",192.168.1.1
2026-05-06T11:00:00Z,ROLE_UPDATED,role,role-123,user-456,"{...}","{...}",192.168.1.1
```

---

## Error Handling

### Standard Error Response

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {},
  "timestamp": "2026-05-06T12:00:00Z"
}
```

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 204 | No Content | Resource deleted |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Cannot delete role (users assigned) |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal error |

### Common Errors

```json
{
  "error": "Unauthorized",
  "code": "UNAUTHORIZED",
  "statusCode": 401
}

{
  "error": "Missing required permission: roles.create",
  "code": "INSUFFICIENT_PERMISSIONS",
  "statusCode": 403
}

{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "statusCode": 422,
  "details": {
    "name": "Name must be 2-50 characters",
    "permissions": "Permissions array cannot be empty"
  }
}

{
  "error": "Role not found",
  "code": "NOT_FOUND",
  "statusCode": 404
}

{
  "error": "Cannot delete role - 5 users still have this role",
  "code": "CONFLICT",
  "statusCode": 409
}
```

---

## Response Formats

### Success Response

All successful responses use this format:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "timestamp": "2026-05-06T12:00:00Z"
}
```

### Paginated Response

For list endpoints:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### With Metadata

```json
{
  "success": true,
  "data": {...},
  "meta": {
    "version": "1.0",
    "timestamp": "2026-05-06T12:00:00Z",
    "requestId": "req-12345"
  }
}
```

---

## Rate Limiting

Rate limit headers in response:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1714996800
```

When limit exceeded:

```http
HTTP/1.1 429 Too Many Requests

{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 300
}
```

---

## Webhook Events

(Optional future enhancement)

When role/permission changes occur, webhooks can be triggered:

```json
{
  "event": "role.created",
  "timestamp": "2026-05-06T10:00:00Z",
  "data": {
    "_id": "role-123",
    "name": "editor",
    "permissions": [...]
  }
}
```

---

**Document Version**: 1.0
**Date**: 2026-05-06
**Status**: PLANNING PHASE - Part 4 of 5 Role Management Planning Documents
