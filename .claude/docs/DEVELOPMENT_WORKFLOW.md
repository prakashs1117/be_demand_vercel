# Development Workflow Framework

## Overview

This document defines the **mandatory workflow** for ALL code changes, feature additions, and modifications. This framework ensures consistent code quality, complete documentation, and comprehensive testing across the entire codebase.

**Status**: ENFORCED - Every task must follow this workflow in sequence.

---

## Mandatory Workflow Steps

### Step 1: JSDoc Comments (Code Documentation)

**Purpose**: Ensure code is self-documenting with clear intent, parameters, and usage examples.

**Requirements**:
- Add JSDoc comments for ALL new functions, classes, and methods
- Include `@param` tags for all parameters
- Include `@returns` or `@return` tag describing return value
- Include `@throws` tag if function can throw errors
- Include `@example` tags showing practical usage
- For classes: include class-level JSDoc describing purpose and usage
- For public methods: complete JSDoc documentation
- Include `@deprecated` if replacing existing code
- Include `@internal` for internal/private methods if needed

**Example**:
```typescript
/**
 * Authenticates a user with email and password.
 *
 * This service validates credentials, checks account status,
 * and generates JWT tokens for subsequent API requests.
 *
 * @param {string} email - User's email address (must be verified format)
 * @param {string} password - User's plaintext password (min 8 chars)
 * @returns {Promise<{accessToken: string, refreshToken: string}>} JWT token pair
 * @throws {UnauthorizedError} If credentials are invalid
 * @throws {LockedAccountError} If account is locked due to failed attempts
 *
 * @example
 * const tokens = await authService.login('user@example.com', 'password123');
 * console.log(tokens.accessToken); // JWT token
 */
async login(email: string, password: string): Promise<TokenPair> {
  // implementation
}
```

**Validation Checklist**:
- [ ] All new functions have JSDoc comments
- [ ] All parameters documented with types
- [ ] Return types documented
- [ ] Error cases documented with @throws
- [ ] At least one @example provided per function
- [ ] Class documentation explains overall purpose
- [ ] Complex logic has inline comments explaining "why"

---

### Step 2: Swagger/OpenAPI Documentation

**Purpose**: Provide API contract documentation for developers and tools.

**For API Endpoints**:
- Add/update Swagger decorators using `@swagger` comments or decorator libraries
- Include request schemas with required fields marked
- Include response schemas for all HTTP status codes (200, 400, 401, 403, 404, 500)
- Include authentication requirements
- Include rate limiting info
- Include parameter descriptions and examples

**Example** (using comments):
```typescript
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login endpoint
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: "SecurePass123!"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         description: Invalid request format
 *       401:
 *         description: Invalid credentials
 */
```

**For Services/Utilities**:
- If service is used across multiple endpoints, document in service JSDoc
- Include integration patterns in JSDoc
- Reference related Swagger endpoints in comments

**Validation Checklist**:
- [ ] All new endpoints have Swagger documentation
- [ ] Request schemas documented with required fields
- [ ] Response schemas documented for all status codes
- [ ] Error responses documented (400, 401, 403, 404, 500)
- [ ] Authentication requirements specified
- [ ] Rate limiting documented if applicable
- [ ] Examples provided in schemas
- [ ] Parameter types and formats specified

---

### Step 3: Unit Tests

**Purpose**: Ensure code is tested, maintainable, and behaves as documented.

**Testing Requirements**:

#### 3.1 Test File Location
- Tests co-located with source code: `src/path/to/feature/__tests__/feature.test.ts`
- Integration tests: `tests/integration/feature.integration.test.ts`
- Test naming: `{featureName}.test.ts` or `{featureName}.spec.ts`

#### 3.2 Test Structure
```typescript
describe('ComponentName', () => {
  describe('methodName', () => {
    it('should do something specific', () => {
      // Arrange
      const input = setupInput();

      // Act
      const result = component.methodName(input);

      // Assert
      expect(result).toBeDefined();
    });

    it('should handle error case', () => {
      // Arrange
      const badInput = null;

      // Act & Assert
      expect(() => component.methodName(badInput)).toThrow();
    });
  });
});
```

#### 3.3 Coverage Requirements
- **Target**: 100% code coverage for new code
- **Minimum**: 80% for modified code
- **What to test**:
  - ✅ Happy path (normal operation)
  - ✅ Error cases (expected errors)
  - ✅ Edge cases (boundary conditions)
  - ✅ Integration between modules

#### 3.4 Test Types by Module

**Error Classes**:
- Test all error constructors with and without parameters
- Test error inheritance chain
- Test error serialization/JSON conversion

**Services/Business Logic**:
- Test all public methods
- Test with valid inputs
- Test with invalid inputs
- Test error handling
- Test async operations
- Test database interactions (with mocks)

**Controllers/Routes**:
- Test request validation
- Test response format
- Test HTTP status codes
- Test error responses
- Use Supertest for integration tests

**Middleware**:
- Test normal operation path
- Test error paths
- Test next() function call
- Test response modification

**Database Models**:
- Test model validation
- Test hooks/middleware
- Test indexes

#### 3.5 Mock Strategy

**Use appropriate mocking based on scope**:
- **Unit Tests**: Mock external dependencies (database, Redis, HTTP)
- **Integration Tests**: Use test doubles (mongodb-memory-server, ioredis-mock)
- **E2E Tests**: Use real services or staging environment

**Mock Hierarchy**:
```
Mock Services → ioredis-mock/mongodb-memory-server → Real Services
(fastest)                                          (slowest)
```

#### 3.6 Test Documentation

Each test file should include:
```typescript
/**
 * Unit Tests for AuthService
 *
 * Tests the complete authentication flow including:
 * - User login with email/password
 * - Token generation and validation
 * - Token refresh and revocation
 * - Error handling for invalid credentials
 *
 * @see src/modules/auth/services/auth.service.ts
 * @see tests/helpers/mongodb-helper.ts for database setup
 */
```

**Validation Checklist**:
- [ ] All new functions have corresponding tests
- [ ] All error paths are tested
- [ ] Edge cases are covered
- [ ] Happy path works
- [ ] Tests are isolated (no interdependencies)
- [ ] Tests use proper mocking for external dependencies
- [ ] Tests have clear Arrange-Act-Assert structure
- [ ] Tests include comments explaining complex logic
- [ ] Test descriptions are specific and actionable
- [ ] Coverage meets thresholds (80-100%)

---

## Workflow Execution Checklist

Use this checklist for EVERY code change:

### Before Starting Implementation
- [ ] Task/feature is clearly defined
- [ ] Requirements are documented
- [ ] Architecture/design is reviewed
- [ ] Team consensus reached (if applicable)

### During Implementation (Step 1: JSDoc)
- [ ] JSDoc comments added for all new code
- [ ] Parameter types documented
- [ ] Return types documented
- [ ] Error cases documented (@throws)
- [ ] Usage examples provided (@example)
- [ ] Complex logic has inline comments

### After Implementation (Step 2: Swagger)
- [ ] Swagger documentation added for new endpoints
- [ ] Request schemas documented
- [ ] Response schemas documented for all status codes
- [ ] Authentication requirements specified
- [ ] Error responses documented
- [ ] Generated docs are readable (run `npm run swagger` or equivalent)

### Testing Phase (Step 3: Unit Tests)
- [ ] Unit tests created for all functions
- [ ] Integration tests created for cross-module interactions
- [ ] Error cases tested
- [ ] Edge cases tested
- [ ] Happy path tested
- [ ] All tests passing: `npm test -- --coverage`
- [ ] Coverage meets threshold (80-100%)

### Verification
- [ ] Code compiles without TypeScript errors: `npx tsc --noEmit`
- [ ] Linter passes: `npm run lint` (if configured)
- [ ] All tests pass: `npm test`
- [ ] Code coverage acceptable: `npm test -- --coverage`
- [ ] Swagger docs readable and accurate
- [ ] JSDoc comments render correctly in IDE

### Final Review
- [ ] Code follows project conventions
- [ ] No console.log() left in code (use logger instead)
- [ ] Error handling is consistent
- [ ] No hardcoded values (use config/env instead)
- [ ] Comments explain WHY, not WHAT
- [ ] Commit message clearly describes changes

---

## Testing Pyramid for Node.js + Express + MongoDB + Redis

```
        /\          ← E2E Tests (5-10%)
       /  \           - Full workflow tests
       ----           - Real services
      /    \
     /      \       ← Integration Tests (20-30%)
    /________\       - Component interactions
   /          \      - mongodb-memory-server
  /            \     - ioredis-mock
 /              \    - Supertest
/______________\

 Base: Unit Tests (60-70%)
 - Individual functions
 - Mocked dependencies
 - Fast execution
```

---

## Quick Reference: Required Files by Feature Type

### New Service/Business Logic
1. `src/modules/feature/services/feature.service.ts` - Implementation with JSDoc
2. `src/modules/feature/services/__tests__/feature.service.test.ts` - Unit tests
3. Update `src/modules/feature/routes/feature.routes.ts` if needed - With JSDoc
4. Add Swagger docs to routes file
5. Update integration tests if cross-module

### New API Endpoint
1. Add JSDoc comments to route handler with Swagger documentation
2. Update service if needed (with JSDoc + Swagger)
3. Add unit tests for controller logic
4. Add integration tests for full endpoint flow with Supertest
5. Verify Swagger UI shows endpoint correctly

### New Error Class
1. Add JSDoc comments explaining error scenario
2. Add unit tests covering constructor variations
3. Update errorHandler middleware if needed (with JSDoc + tests)

### Bug Fix
1. Add JSDoc comment explaining the bug and fix (in code comment)
2. Add regression test that would fail with old code
3. Update Swagger docs if behavior changes
4. Verify all related tests still pass

---

## Tools and Commands

```bash
# Run all tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- path/to/test.test.ts

# Watch mode for development
npm test -- --watch

# Generate coverage report
npm test -- --coverage --coverageReporters=text

# Type check
npx tsc --noEmit

# View Swagger docs (when server running)
http://localhost:4000/api-docs

# Lint code
npm run lint

# Format code
npm run format
```

---

## Common Patterns

### Pattern 1: Service Testing
```typescript
/**
 * Unit Tests for UserService
 *
 * @see src/modules/users/services/user.service.ts
 */

describe('UserService', () => {
  let userService: UserService;
  let mockUserModel: jest.Mocked<Model<User>>;

  beforeEach(() => {
    mockUserModel = createMockModel();
    userService = new UserService(mockUserModel);
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      // Arrange
      const userId = 'user123';
      const mockUser = createMockUser({ _id: userId });
      mockUserModel.findById.mockResolvedValue(mockUser);

      // Act
      const result = await userService.getUserById(userId);

      // Assert
      expect(result).toEqual(mockUser);
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundError when user not found', async () => {
      // Arrange
      mockUserModel.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(userService.getUserById('invalid'))
        .rejects.toThrow(NotFoundError);
    });
  });
});
```

### Pattern 2: Controller Testing with Supertest
```typescript
/**
 * Integration Tests for User Routes
 *
 * @see src/modules/users/routes/user.routes.ts
 */

describe('GET /api/users/:id', () => {
  it('should return user profile', async () => {
    // Arrange
    const userId = 'user123';
    const mockUser = createMockUser({ _id: userId });
    jest.spyOn(UserModel, 'findById').mockResolvedValue(mockUser);

    // Act
    const response = await supertest(app)
      .get(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${validToken}`);

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUser);
  });
});
```

### Pattern 3: Error Handling Testing
```typescript
describe('Error Handling', () => {
  it('should return 401 for missing auth token', async () => {
    // Act
    const response = await supertest(app)
      .get('/api/protected-route');

    // Assert
    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Unauthorized');
  });
});
```

---

## Code Review Checklist for Reviewers

Before approving code changes, verify:

- [ ] **JSDoc**: All functions have complete JSDoc comments
  - Parameters documented with types
  - Return type documented
  - Errors (@throws) documented
  - At least one @example provided

- [ ] **Swagger**: API endpoints have complete Swagger documentation
  - Request/response schemas defined
  - All status codes documented
  - Authentication specified
  - Error responses explained

- [ ] **Tests**: Comprehensive test coverage
  - Happy path tested
  - Error cases tested
  - Edge cases tested
  - Coverage ≥ 80% for modified code
  - All tests passing

- [ ] **Code Quality**:
  - No console.log() (use logger)
  - No hardcoded values
  - Proper error handling
  - Type safety (TypeScript)

- [ ] **Documentation**:
  - README updated if needed
  - API docs generated correctly
  - Complex logic explained

---

## Future Enhancements

1. **Pre-commit Hooks**: Automatically validate JSDoc + run tests before commit
2. **CI/CD Pipeline**: Enforce coverage thresholds in pull requests
3. **Documentation Generation**: Auto-generate Swagger from JSDoc
4. **Test Report**: Generate HTML coverage reports
5. **Code Analysis**: Integrate ESLint/Prettier with workflow

---

## Questions?

If clarification is needed about this workflow, refer to:
- `TESTING_STRATEGY.md` - Testing approach details
- `TESTING_GUIDE.md` - How to write tests
- Project JSDoc comments - Code examples
- Swagger documentation - API contract examples

---

**Last Updated**: 2026-05-04
**Status**: ACTIVE - All code changes must follow this workflow
