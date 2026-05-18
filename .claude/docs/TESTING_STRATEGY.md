# Testing Strategy - Industry Best Practices

## Overview

This project follows the **Testing Pyramid** approach with industry-standard tools for Node.js + Express + MongoDB + Redis stack.

```
        /\
       /  \      E2E Tests (Few)
      /____\     - Real MongoDB & Redis
     /      \    - Full environment tests
    /________\
   /          \  Integration Tests (More)
  /____________\ - mongodb-memory-server
 /              \- ioredis-mock
/________________\ Unit Tests (Most)
                   - Pure logic
                   - Mocked dependencies
```

## Testing Stack

| Layer | Tool | Purpose |
|-------|------|---------|
| **Test Runner** | Jest | Fast parallel execution, built-in mocking |
| **HTTP Testing** | Supertest | Test Express routes without starting server |
| **Database** | mongodb-memory-server | In-memory MongoDB for fast, isolated tests |
| **Cache** | ioredis-mock | Mock Redis without running Redis server |
| **Coverage** | Jest --coverage | Track code coverage metrics |

## Test Levels

### 1. Unit Tests (src/**/__tests__/*.test.ts)

**Goal**: Test individual functions in isolation

**Characteristics**:
- ✅ Fast (milliseconds)
- ✅ No external dependencies
- ✅ Mock everything (DB, Redis, External APIs)
- ✅ Focus on business logic

**Example**:
```typescript
// src/shared/utils/__tests__/validator.test.ts
describe('Email Validator', () => {
  it('should validate correct email format', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('should reject invalid email format', () => {
    expect(isValidEmail('invalid-email')).toBe(false);
  });
});
```

**When to Use**:
- Testing utility functions
- Testing validation logic
- Testing business rules
- Testing data transformations

### 2. Integration Tests (tests/integration/*.test.ts)

**Goal**: Test how components work together

**Characteristics**:
- ✅ Medium speed (seconds)
- ✅ Uses mongodb-memory-server (real MongoDB in RAM)
- ✅ Uses ioredis-mock (simulated Redis)
- ✅ Tests full request → response flow
- ✅ **This is where most bugs are found**

**Example**:
```typescript
// tests/integration/auth.integration.test.ts
describe('POST /api/v1/auth/register', () => {
  beforeAll(async () => {
    await connectDB(); // In-memory MongoDB
    createRedisMock(); // Mock Redis
  });

  afterEach(async () => {
    await clearDB(); // Clean data between tests
  });

  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!',
      })
      .expect(201);

    expect(response.body.success).toBe(true);

    // Verify in database
    const user = await User.findOne({ email: 'test@example.com' });
    expect(user).toBeTruthy();
  });
});
```

**When to Use**:
- Testing API endpoints
- Testing authentication flows
- Testing database operations
- Testing multi-step workflows

### 3. E2E Tests (tests/e2e/*.test.ts)

**Goal**: Test entire system with real infrastructure

**Characteristics**:
- ⚠️ Slow (minutes)
- Uses real MongoDB instance
- Uses real Redis instance
- Tests against staging/production-like environment
- Focuses on happy paths

**Example**:
```typescript
// tests/e2e/user-journey.test.ts
describe('Complete User Journey', () => {
  it('user can register, login, and access profile', async () => {
    // 1. Register
    const registerRes = await request(process.env.API_URL)
      .post('/api/v1/auth/register')
      .send(userData)
      .expect(201);

    const { accessToken } = registerRes.body.data.tokens;

    // 2. Login
    const loginRes = await request(process.env.API_URL)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    // 3. Get Profile
    await request(process.env.API_URL)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });
});
```

**When to Use**:
- Testing critical user journeys
- Validating infrastructure setup
- Pre-deployment smoke tests
- Production monitoring

## Test Helpers

### MongoDB Helper (mongodb-memory-server)

```typescript
// tests/helpers/mongodb-helper.ts
import { MongoMemoryServer } from 'mongodb-memory-server';

export const connectDB = async () => {
  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
};

export const clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

export const closeDB = async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
};
```

**Benefits**:
- ✅ No need for running MongoDB instance
- ✅ Each test gets fresh database
- ✅ Tests run in parallel without conflicts
- ✅ Fast (runs in RAM)

### Redis Helper (ioredis-mock)

```typescript
// tests/helpers/redis-helper.ts
import RedisMock from 'ioredis-mock';

let redisMock: RedisMock;

export const createRedisMock = () => {
  redisMock = new RedisMock();
  return redisMock;
};

export const clearRedis = async () => {
  await redisMock.flushall();
};
```

**Benefits**:
- ✅ No need for running Redis instance
- ✅ Test cache logic without infrastructure
- ✅ Fast and reliable
- ✅ Perfect for CI/CD pipelines

## Running Tests

### All Tests
```bash
npm test
```

### By Type
```bash
# Unit tests only
npm test -- --testPathPattern="__tests__"

# Integration tests only
npm test -- --testPathPattern="integration"

# E2E tests only
npm test -- --testPathPattern="e2e"
```

### With Coverage
```bash
npm test -- --coverage

# View HTML report
open coverage/lcov-report/index.html
```

### Watch Mode (Development)
```bash
npm run test:watch
```

### Specific File
```bash
npm test -- auth.integration.test.ts
```

## Test Isolation (Critical!)

Always ensure tests are **idempotent** and don't affect each other:

```typescript
describe('Test Suite', () => {
  beforeAll(async () => {
    await connectDB();
    createRedisMock();
  });

  afterEach(async () => {
    await clearDB();      // Clear MongoDB
    await clearRedis();   // Clear Redis
  });

  afterAll(async () => {
    await closeDB();
    await closeRedis();
  });
});
```

## Coverage Goals

| Category | Target | Why |
|----------|--------|-----|
| **Statements** | 100% | Every line executed |
| **Branches** | 100% | All if/else paths tested |
| **Functions** | 100% | All functions called |
| **Lines** | 100% | Complete code coverage |

**Note**: 100% coverage doesn't mean zero bugs, but it ensures:
- All code paths are tested
- Edge cases are considered
- Refactoring is safe

## Best Practices

### ✅ DO:
1. **Test behavior, not implementation**
   ```typescript
   // Good
   expect(response.body.success).toBe(true);

   // Bad
   expect(authService.generateToken).toHaveBeenCalledTimes(1);
   ```

2. **Use descriptive test names**
   ```typescript
   it('should reject login with incorrect password')
   ```

3. **Arrange-Act-Assert pattern**
   ```typescript
   // Arrange
   const user = await User.create(userData);

   // Act
   const response = await request(app).post('/login').send(credentials);

   // Assert
   expect(response.status).toBe(200);
   ```

4. **Clean up after tests**
   ```typescript
   afterEach(async () => {
     await clearDB();
     await clearRedis();
   });
   ```

5. **Test error cases**
   ```typescript
   it('should return 400 for invalid email format')
   it('should return 409 for duplicate email')
   it('should return 401 for wrong password')
   ```

### ❌ DON'T:
1. Don't test external libraries (trust they work)
2. Don't share state between tests
3. Don't use real databases for unit tests
4. Don't write tests that depend on execution order
5. Don't ignore flaky tests (fix them!)

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'

      - run: npm install
      - run: npm test -- --coverage

      - name: Upload Coverage
        uses: codecov/codecov-action@v2
```

## Debugging Tests

### Common Issues

**Test hangs**:
```bash
# Use detectOpenHandles to find the issue
npm test -- --detectOpenHandles
```

**Random failures**:
```bash
# Run specific test file multiple times
npm test -- auth.test.ts --verbose
```

**Coverage not working**:
```bash
# Check if files are included in collectCoverageFrom
npm test -- --coverage --verbose
```

## Summary Checklist

- [ ] Unit tests for all utility functions
- [ ] Integration tests for all API endpoints
- [ ] E2E tests for critical user journeys
- [ ] mongodb-memory-server configured
- [ ] ioredis-mock configured
- [ ] Supertest for HTTP testing
- [ ] Test isolation with beforeEach/afterEach
- [ ] Coverage reports enabled
- [ ] CI/CD pipeline configured
- [ ] Flaky tests fixed

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest GitHub](https://github.com/visionmedia/supertest)
- [mongodb-memory-server](https://github.com/nodkz/mongodb-memory-server)
- [ioredis-mock](https://github.com/stipsan/ioredis-mock)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

**Remember**: Good tests are your safety net. Write them first, refactor with confidence! 🚀
