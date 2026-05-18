# System Architecture Documentation

## Overview

This document describes the enterprise-grade architecture of the Node.js + Express + MongoDB backend system designed to handle 1M+ users with multi-tenant support.

## Architecture Pattern

### Clean Architecture (Layered Architecture)

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│         (Routes, Controllers, Middlewares)                   │
├─────────────────────────────────────────────────────────────┤
│                     Business Logic Layer                     │
│                      (Services)                              │
├─────────────────────────────────────────────────────────────┤
│                      Data Access Layer                       │
│              (Repositories, Models)                          │
├─────────────────────────────────────────────────────────────┤
│                       Database Layer                         │
│              (MongoDB, Redis)                                │
└─────────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

#### 1. Presentation Layer
- **Routes**: Define API endpoints
- **Controllers**: Handle HTTP requests/responses
- **Middlewares**: Authentication, validation, rate limiting
- **Validators**: Request data validation

#### 2. Business Logic Layer
- **Services**: Implement business rules
- **Utilities**: Helper functions
- **Email Service**: Email notifications
- **File Service**: File upload/download logic

#### 3. Data Access Layer
- **Repositories**: Database query abstraction (optional)
- **Models**: MongoDB schemas and methods
- **Database Managers**: Connection management

#### 4. Database Layer
- **MongoDB**: Primary data store
- **Redis**: Caching and rate limiting

## Multi-Tenant Architecture

### Database Isolation Strategy

**Separate Database Per Tenant** approach provides:
- **Maximum Data Isolation**: Complete database separation
- **Performance**: No query overhead for filtering by tenant
- **Backup & Restore**: Per-tenant backup capabilities
- **Compliance**: Meets strict data residency requirements

```
Master Database (enterprise_api_master)
├── tenants collection
├── super_admin_users collection
└── global_settings collection

Tenant Database 1 (tenant_abc123)
├── users collection
├── settings collection
└── tenant-specific collections

Tenant Database 2 (tenant_xyz789)
├── users collection
├── settings collection
└── tenant-specific collections
```

### Tenant Connection Management

```typescript
// Tenant Manager handles database connections
class TenantManager {
  - getTenantConnection(tenantId): Promise<Connection>
  - closeTenantConnection(tenantId): Promise<void>
  - provisionTenant(tenantId): Promise<void>
}
```

**Connection Pooling**:
- Master DB: 10 max connections, 5 min connections
- Per Tenant: 10 max connections, 2 min connections
- Connections cached and reused

## Authentication & Authorization

### JWT Token Strategy

```
┌──────────────────────────────────────────────────────────┐
│                     User Login                           │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────┐
│  Generate Access Token (15min) + Refresh Token (7d)      │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ├─► Access Token → Response Body
                 │
                 └─► Refresh Token → HTTP-Only Cookie + Redis
```

**Token Structure**:

Access Token (JWT):
```json
{
  "userId": "user-id",
  "email": "user@example.com",
  "role": "user",
  "tenantId": "tenant-id",
  "iat": 1234567890,
  "exp": 1234568790
}
```

Refresh Token (UUID stored in Redis):
```
Key: token-uuid
Value: {userId, tenantId, expiresAt}
```

### Authorization Flow

```
1. Client Request → Authorization Header: Bearer <access-token>
2. Auth Middleware → Verify JWT Token
3. Decode Token → Extract user info
4. Attach user to request.user
5. Check role permissions
6. Proceed to controller or reject
```

### Role-Based Access Control (RBAC)

```
┌─────────────────┬──────────────────────────────────────┐
│ Role            │ Permissions                          │
├─────────────────┼──────────────────────────────────────┤
│ super_admin     │ Full access to all tenants           │
│ tenant_admin    │ Full access within own tenant        │
│ user            │ Limited access within own tenant     │
└─────────────────┴──────────────────────────────────────┘
```

## Request Lifecycle

### Complete Request Flow

```
1. HTTP Request
   ↓
2. Rate Limiter (Redis)
   ↓
3. CORS Middleware
   ↓
4. Body Parser
   ↓
5. Cookie Parser
   ↓
6. Security Middlewares (Helmet, Sanitize, HPP)
   ↓
7. Request Logger (Morgan)
   ↓
8. Route Matching
   ↓
9. Authentication Middleware (if protected)
   ↓
10. Authorization Middleware (role check)
   ↓
11. Validation Middleware (Joi)
   ↓
12. Controller
   ↓
13. Service Layer (Business Logic)
   ↓
14. Repository/Model (Database)
   ↓
15. Response
   ↓
16. Error Handler (if error occurs)
```

## Scalability Considerations

### Horizontal Scaling

```
                    ┌──────────────┐
                    │ Load Balancer│
                    │   (Nginx)    │
                    └──────┬───────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼─────┐  ┌──────▼─────┐  ┌──────▼─────┐
    │  Node.js   │  │  Node.js   │  │  Node.js   │
    │  Instance  │  │  Instance  │  │  Instance  │
    │    #1      │  │    #2      │  │    #3      │
    └──────┬─────┘  └──────┬─────┘  └──────┬─────┘
           │               │               │
           └───────────────┼───────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
       ┌──────▼─────┐          ┌────────▼────────┐
       │  MongoDB   │          │     Redis       │
       │  Cluster   │          │    Cluster      │
       └────────────┘          └─────────────────┘
```

### Performance Optimizations

1. **Connection Pooling**
   - MongoDB: Reuse connections
   - Redis: Single connection per instance

2. **Caching Strategy**
   - Session data in Redis
   - Rate limit counters in Redis
   - Frequently accessed data

3. **Database Indexing**
   - User email index
   - Tenant ID index
   - Created date index

4. **Response Compression**
   - gzip compression enabled
   - Reduces bandwidth usage

### Handling 1M+ Users

**Capacity Planning**:
```
Assumptions:
- Average request size: 5KB
- Average response size: 10KB
- 1M active users
- Peak: 10% concurrent (100K users)
- Average 10 requests/minute per user

Required Capacity:
- Requests/sec: 100K * 10 / 60 = 16,667 RPS
- With 10 Node.js instances: ~1,667 RPS per instance
- Bandwidth: ~250 MB/s (compressed: ~50 MB/s)
```

**Scaling Strategy**:
1. Start with 3-5 instances
2. Monitor CPU, memory, response times
3. Auto-scale based on metrics
4. Use Kubernetes HPA (Horizontal Pod Autoscaler)

## Data Flow Patterns

### User Registration Flow

```
1. POST /api/v1/auth/register
   ↓
2. Validate input data
   ↓
3. Check if email exists (Master DB)
   ↓
4. Hash password (bcrypt)
   ↓
5. Create user in Master DB
   ↓
6. Generate verification token
   ↓
7. Send verification email (async)
   ↓
8. Generate JWT tokens
   ↓
9. Store refresh token in Redis
   ↓
10. Return user + access token
```

### Multi-Tenant Data Access

```
1. Request with tenantId in JWT
   ↓
2. Extract tenantId from token
   ↓
3. Get/Create tenant connection
   ↓
4. Execute query on tenant database
   ↓
5. Return data
   ↓
6. Connection remains in pool
```

## Error Handling Strategy

### Error Classification

```
┌──────────────────────────────────────────────────┐
│ Operational Errors (Expected)                    │
│ - Validation errors                              │
│ - Authentication errors                          │
│ - Not found errors                               │
│ → Handle gracefully, return user-friendly message│
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ Programmer Errors (Unexpected)                   │
│ - Null reference errors                          │
│ - Type errors                                    │
│ - Syntax errors                                  │
│ → Log full stack trace, return generic message  │
└──────────────────────────────────────────────────┘
```

### Error Response Format

```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "Detailed error (development only)",
  "stack": "Stack trace (development only)"
}
```

## Security Architecture

### Defense in Depth

```
Layer 1: Network Security
├─ Firewall rules
├─ DDoS protection
└─ SSL/TLS encryption

Layer 2: Application Security
├─ Rate limiting
├─ CORS policies
├─ Security headers (Helmet)
└─ Input validation

Layer 3: Authentication & Authorization
├─ JWT tokens
├─ HTTP-only cookies
├─ Password hashing
└─ Role-based access

Layer 4: Data Security
├─ NoSQL injection prevention
├─ XSS protection
├─ Data encryption at rest
└─ Secure database connections
```

## Monitoring & Observability

### Logging Strategy

```
Application Logs
├─ combined.log (all logs)
├─ error.log (errors only)
├─ exceptions.log (uncaught exceptions)
└─ rejections.log (unhandled promises)

Log Levels:
- error: System errors
- warn: Warnings
- info: Important events
- http: HTTP requests
- debug: Debug information
```

### Health Checks

```
/health → Overall system health
/health/ready → App ready to serve traffic?
/health/live → App alive?
```

### Metrics to Monitor

1. **Application Metrics**
   - Request rate (RPS)
   - Response time (p50, p95, p99)
   - Error rate
   - Active connections

2. **System Metrics**
   - CPU usage
   - Memory usage
   - Disk I/O
   - Network I/O

3. **Database Metrics**
   - Query execution time
   - Connection pool usage
   - Slow queries
   - Database size

4. **Business Metrics**
   - Active users
   - Tenant count
   - API usage per tenant
   - Failed login attempts

## Technology Stack

### Core Technologies
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4
- **Language**: TypeScript 5
- **Database**: MongoDB 5+
- **Cache**: Redis 6+

### Key Libraries
- **Authentication**: jsonwebtoken, bcryptjs
- **Validation**: Joi
- **Email**: Nodemailer
- **File Upload**: Multer, AWS SDK
- **Logging**: Winston
- **Documentation**: Swagger
- **Security**: Helmet, cors, express-mongo-sanitize

## Future Enhancements

1. **Microservices Migration**
   - Split into separate services
   - API Gateway pattern
   - Event-driven architecture

2. **GraphQL API**
   - Alternative to REST
   - Flexible queries
   - Real-time subscriptions

3. **Message Queue**
   - RabbitMQ or Kafka
   - Async job processing
   - Event streaming

4. **Search Engine**
   - Elasticsearch integration
   - Full-text search
   - Analytics

5. **Caching Layer**
   - CDN for static assets
   - API response caching
   - Query result caching
