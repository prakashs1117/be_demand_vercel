# Workflow Implementation Guide

## Purpose

This guide serves as the **definitive reference** for implementing the three-stage development workflow: **JSDoc → Swagger → Unit Tests**.

It is intended for:
1. **AI Agents/Claude Code** - Automated enforcement of workflow
2. **Human Developers** - Manual compliance with standards
3. **Code Reviewers** - Verification checklist

This guide ensures EVERY code change follows the same rigorous process.

---

## Quick Reference: The Three-Stage Workflow

```
┌─────────────────────────────────────────────────────────┐
│  STAGE 1: JSDoc Comments (Code Documentation)          │
│  When: While writing code                              │
│  What: Document functions, parameters, returns, errors │
│  Who: Developer writes, AI assistant ensures           │
│  Tool: TypeScript JSDoc standard                        │
│  Time: 5-10 minutes per function                        │
└─────────────────────────────────────────────────────────┘
           ↓ THEN (sequential, not parallel)
┌─────────────────────────────────────────────────────────┐
│  STAGE 2: Swagger/OpenAPI (API Documentation)          │
│  When: After code is written                           │
│  What: Document endpoints, schemas, responses          │
│  Who: Developer writes, AI assistant ensures           │
│  Tool: Swagger/OpenAPI standard                        │
│  Time: 5-10 minutes per endpoint                       │
└─────────────────────────────────────────────────────────┘
           ↓ THEN (sequential, not parallel)
┌─────────────────────────────────────────────────────────┐
│  STAGE 3: Unit Tests (Test Coverage)                   │
│  When: After code and docs complete                    │
│  What: Write tests covering all paths                  │
│  Who: Developer writes, AI assistant generates         │
│  Tool: Jest, Supertest, mocks                          │
│  Time: 15-30 minutes per feature                       │
└─────────────────────────────────────────────────────────┘
           ↓ VERIFY
┌─────────────────────────────────────────────────────────┐
│  VERIFICATION: Check all stages complete               │
│  - npm test -- --coverage (≥80%)                        │
│  - npx tsc --noEmit (no TS errors)                      │
│  - Manual JSDoc review                                  │
│  - Swagger UI check                                     │
└─────────────────────────────────────────────────────────┘
```

---

## Stage 1: JSDoc Implementation Guide

### When to Apply JSDoc

**MUST HAVE JSDoc**:
- ✅ All public functions
- ✅ All public methods in classes
- ✅ All exported classes
- ✅ All exported constants (with explanations)
- ✅ All exported types/interfaces (brief description)

**SHOULD HAVE JSDoc**:
- ✅ Complex private methods
- ✅ Utility functions
- ✅ Service methods

**OPTIONAL**:
- ❌ Simple getters/setters
- ❌ One-liner utility functions
- ❌ Test-only code

### JSDoc Template: Function

```typescript
/**
 * [One-line summary of what function does]
 *
 * [Optional longer description explaining:
 *  - Why this function exists
 *  - When to use it
 *  - Important considerations]
 *
 * @param {Type} paramName - [Description of parameter and acceptable values]
 * @param {Type} [optionalParam] - [Description of optional parameter]
 * @returns {Type} [Description of what is returned and when]
 * @throws {ErrorType} [When this error is thrown and why]
 *
 * @example
 * // Basic usage
 * const result = functionName(param1, param2);
 * console.log(result); // Shows what to expect
 *
 * @example
 * // Advanced usage
 * const advanced = await functionName(complexParam);
 */
async function functionName(
  paramName: string,
  optionalParam?: number
): Promise<ReturnType> {
  // Implementation
}
```

### JSDoc Template: Class

```typescript
/**
 * [ClassName] - [One-line purpose]
 *
 * [Longer description]:
 * - Responsibility 1
 * - Responsibility 2
 * - Responsibility 3
 *
 * Multi-tenant support: [Yes/No and how]
 * Thread-safe: [Yes/No and considerations]
 *
 * @example
 * const instance = new ClassName(dependencies);
 * const result = await instance.method(params);
 */
export class ClassName {
  /**
   * [Method description]
   * @param {Type} param - Parameter description
   * @returns {Promise<Type>} What is returned
   * @throws {ErrorType} When errors occur
   */
  async method(param: Type): Promise<Type> {}
}
```

### JSDoc Template: Complex Algorithm

```typescript
/**
 * Calculates X using [algorithm name/reference]
 *
 * Algorithm explanation:
 * 1. Step one
 * 2. Step two
 * 3. Step three with special consideration
 *
 * Time complexity: O(n log n)
 * Space complexity: O(n)
 *
 * Reference: [Link to algorithm or research paper if applicable]
 *
 * @param {Type[]} input - Unsorted array of items
 * @returns {Type[]} Sorted array maintaining original references
 * @throws {ValidationError} If input is not an array
 *
 * @example
 * const items = [3, 1, 2];
 * const sorted = complexAlgorithm(items);
 * console.log(sorted); // [1, 2, 3]
 */
function complexAlgorithm(input: Type[]): Type[] {
  // Explain complex logic with inline comments
  // Why are we doing this?
  // What's the edge case being handled?
}
```

### Common JSDoc Tags

| Tag | Purpose | Example |
|-----|---------|---------|
| `@param` | Document function parameter | `@param {string} name - User's full name` |
| `@returns` | Document return value | `@returns {Promise<User>} The created user` |
| `@throws` | Document error conditions | `@throws {ValidationError} If name is empty` |
| `@example` | Show usage example | `@example const user = await getUser('123');` |
| `@deprecated` | Mark as deprecated | `@deprecated Use newFunction instead` |
| `@internal` | Mark as internal/private | `@internal Only for module use` |
| `@see` | Reference related code | `@see UserService for dependencies` |
| `@todo` | Mark incomplete work | `@todo Add email verification` |

### Validation Checklist: JSDoc

- [ ] All public functions have complete JSDoc
- [ ] All parameters documented with `@param`
- [ ] All parameters have type annotations (e.g., `{string}`, `{Promise<User>}`)
- [ ] Return type documented with `@returns`
- [ ] Errors documented with `@throws`
- [ ] At least one `@example` provided
- [ ] Complex logic has inline comments explaining "why"
- [ ] No spelling/grammar errors in comments
- [ ] Comments are clear and precise
- [ ] Type annotations use correct TypeScript syntax

---

## Stage 2: Swagger Implementation Guide

### When to Apply Swagger

**MUST HAVE Swagger** (for HTTP Endpoints):
- ✅ All new API routes
- ✅ All route methods (GET, POST, PUT, DELETE, PATCH)
- ✅ All public endpoints

**OPTIONAL** (for Services):
- ✅ Document service interfaces if used by multiple endpoints
- ❌ No Swagger needed for pure service code (only JSDoc)

### Swagger Template: Endpoint

```typescript
/**
 * @swagger
 * /api/resource:
 *   post:
 *     summary: [Brief description of what endpoint does]
 *     description: |
 *       [Longer description of endpoint:
 *       - What business logic it performs
 *       - When to use it
 *       - Important considerations]
 *     tags:
 *       - ResourceName
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - field1
 *               - field2
 *             properties:
 *               field1:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 50
 *                 description: What this field represents
 *                 example: "example-value"
 *               field2:
 *                 type: number
 *                 minimum: 0
 *                 description: What this field represents
 *                 example: 42
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   description: Unique identifier
 *                 field1:
 *                   type: string
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid request - missing or invalid fields
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *       401:
 *         description: Unauthorized - missing or invalid authentication token
 *       403:
 *         description: Forbidden - insufficient permissions
 *       404:
 *         description: Not found - resource does not exist
 *       500:
 *         description: Internal server error
 */
router.post('/', authenticate, async (req, res, next) => {
  // Implementation
});
```

### Swagger Types Reference

```swagger
# Strings
type: string                    # Plain text
type: string, format: email    # Email format
type: string, format: date-time # ISO 8601 datetime
type: string, pattern: "^[0-9]{3}-[0-9]{3}-[0-9]{4}$"  # Phone with regex

# Numbers
type: integer                   # Whole number
type: number                    # Decimal number
type: number, format: float    # Float

# Arrays
type: array, items: {type: string}   # Array of strings

# Objects
type: object, properties: {key: {type: string}}  # Object with properties

# Boolean
type: boolean
```

### Common Swagger Validations

```swagger
# String
minLength: 1           # Minimum length
maxLength: 255         # Maximum length
pattern: "^[a-z]+$"   # Regex pattern

# Number
minimum: 0            # Minimum value
maximum: 100          # Maximum value
exclusiveMinimum: 0   # Greater than (not equal)
exclusiveMaximum: 100 # Less than (not equal)

# All types
required: true        # Is required in request
nullable: false       # Can be null
example: "value"      # Example value
description: "desc"   # Human-readable description
```

### HTTP Status Code Standards

| Code | Use Case | Example Response |
|------|----------|------------------|
| 200 | Success | `{ id: 123, name: "User" }` |
| 201 | Created | `{ id: 123, created: true }` (POST only) |
| 204 | No Content | Empty body (DELETE success) |
| 400 | Bad Request | `{ error: "Invalid email format" }` |
| 401 | Unauthorized | `{ error: "Missing authentication token" }` |
| 403 | Forbidden | `{ error: "Insufficient permissions" }` |
| 404 | Not Found | `{ error: "User not found" }` |
| 409 | Conflict | `{ error: "Email already exists" }` |
| 422 | Validation Error | `{ error: "Validation failed", details: [...] }` |
| 429 | Too Many Requests | `{ error: "Rate limit exceeded" }` |
| 500 | Server Error | `{ error: "Internal server error" }` |

### Validation Checklist: Swagger

- [ ] All endpoints have @swagger documentation
- [ ] Endpoint summary is clear and concise
- [ ] Request schema is defined (if applicable)
- [ ] All required fields marked as `required: true`
- [ ] Response schema defined for 200 status
- [ ] All error status codes documented (400, 401, 403, 404, 500)
- [ ] Error responses have description and example
- [ ] Authentication/authorization requirements specified
- [ ] Parameter types and formats specified
- [ ] Examples are realistic and helpful
- [ ] Swagger UI renders correctly (manual check)
- [ ] No description fields with placeholder text

---

## Stage 3: Unit Tests Implementation Guide

### Test File Location & Naming

**Service Tests**:
```
src/modules/{feature}/services/
  ├── {feature}.service.ts
  └── __tests__/
      └── {feature}.service.test.ts
```

**Controller/Route Tests**:
```
tests/
  └── integration/
      └── {feature}.integration.test.ts
```

**Error Class Tests**:
```
src/shared/errors/
  ├── AppError.ts
  └── __tests__/
      └── AppError.test.ts
```

### Test Structure: Arrange-Act-Assert

```typescript
describe('ServiceName', () => {
  describe('methodName', () => {
    it('should [expected behavior] when [condition]', () => {
      // ARRANGE: Set up test data and mocks
      const input = 'test-input';
      const expected = { id: '1', name: 'Test' };
      mockDatabase.findOne.mockResolvedValue(expected);

      // ACT: Call the function being tested
      const result = await service.methodName(input);

      // ASSERT: Verify the result
      expect(result).toEqual(expected);
      expect(mockDatabase.findOne).toHaveBeenCalledWith(input);
    });
  });
});
```

### Test Template: Service Method

```typescript
/**
 * Unit Tests for {Feature}Service
 *
 * @see src/modules/{feature}/services/{feature}.service.ts
 */

describe('{Feature}Service', () => {
  let service: {Feature}Service;
  let mockDependency: jest.Mocked<typeof Dependency>;

  beforeEach(() => {
    // Initialize mocks and service
    mockDependency = createMockModel();
    service = new {Feature}Service(mockDependency);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('methodName', () => {
    // Test 1: Happy path
    it('should successfully return result when given valid input', async () => {
      const input = 'valid-input';
      const expected = { id: '1', name: 'Result' };
      mockDependency.findOne.mockResolvedValue(expected);

      const result = await service.methodName(input);

      expect(result).toEqual(expected);
      expect(mockDependency.findOne).toHaveBeenCalledWith(input);
    });

    // Test 2: Error case
    it('should throw ValidationError when input is invalid', async () => {
      const input = ''; // Empty string is invalid

      await expect(service.methodName(input))
        .rejects.toThrow(ValidationError);
    });

    // Test 3: Edge case
    it('should handle edge case where [specific condition]', async () => {
      const edgeInput = null;

      await expect(service.methodName(edgeInput))
        .rejects.toThrow(ValidationError);
    });

    // Test 4: Verify integration
    it('should call dependency with correct parameters', async () => {
      const input = 'test';
      mockDependency.findOne.mockResolvedValue(null);

      try {
        await service.methodName(input);
      } catch (e) {
        // Expected to throw
      }

      expect(mockDependency.findOne).toHaveBeenCalledWith(input);
    });
  });
});
```

### Test Template: HTTP Endpoint (Integration)

```typescript
/**
 * Integration Tests for {Feature} Routes
 *
 * @see src/modules/{feature}/routes/{feature}.routes.ts
 */

import supertest from 'supertest';
import app from '../../../src/app';

describe('POST /api/{resource}', () => {
  // Test 1: Happy path
  it('should successfully create resource', async () => {
    const payload = {
      field1: 'value1',
      field2: 'value2',
    };

    const response = await supertest(app)
      .post('/api/{resource}')
      .set('Authorization', `Bearer ${validToken}`)
      .send(payload);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(response.body.field1).toBe('value1');
  });

  // Test 2: Validation error
  it('should return 400 when required field missing', async () => {
    const invalidPayload = {
      // Missing required field1
      field2: 'value2',
    };

    const response = await supertest(app)
      .post('/api/{resource}')
      .send(invalidPayload);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  // Test 3: Authentication error
  it('should return 401 when missing auth token', async () => {
    const payload = { field1: 'value1', field2: 'value2' };

    const response = await supertest(app)
      .post('/api/{resource}')
      .send(payload);
    // No auth header

    expect(response.status).toBe(401);
  });
});
```

### Test Best Practices

**DO**:
- ✅ Use descriptive test names: `it('should return user when given valid ID')`
- ✅ Test one thing per test
- ✅ Use beforeEach() for common setup
- ✅ Use afterEach() for cleanup
- ✅ Mock external dependencies
- ✅ Test both success and failure paths
- ✅ Include edge cases
- ✅ Use proper assertions: `expect().toEqual()`, `expect().toThrow()`

**DON'T**:
- ❌ Don't test implementation details (test behavior)
- ❌ Don't have interdependent tests
- ❌ Don't use generic test names: `it('works')`
- ❌ Don't skip tests with `.skip` or `.only`
- ❌ Don't console.log() for debugging (use debugger)
- ❌ Don't test multiple things in one test
- ❌ Don't forget to test error cases
- ❌ Don't leave mocks from previous tests

### Test Coverage Requirements

```
File Types                          Target Coverage
─────────────────────────────────────────────────
Error classes                       100%
Middleware                          100%
Services/Business Logic             100%
Routes/Controllers                  80%+
Utilities                           80%+
Complex algorithms                  100%
Database models                     80%+
─────────────────────────────────────────────────
MINIMUM for new code                80%
TARGET for new code                 100%
```

### Running Tests

```bash
# Run all tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- src/modules/feature/__tests__/feature.test.ts

# Watch mode (for development)
npm test -- --watch

# Show coverage report
npm test -- --coverage --coverageReporters=text

# Run tests matching pattern
npm test -- --testNamePattern="should return"
```

### Validation Checklist: Tests

- [ ] All functions have corresponding tests
- [ ] Happy path tested (normal operation)
- [ ] Error paths tested (expected errors)
- [ ] Edge cases tested (boundary conditions)
- [ ] Invalid inputs tested
- [ ] Tests use Arrange-Act-Assert pattern
- [ ] Tests are isolated (no interdependencies)
- [ ] Mocks are properly configured
- [ ] All assertions are explicit
- [ ] No console.log() in tests
- [ ] No `.skip` or `.only` left in tests
- [ ] Coverage ≥ 80% (target 100%)
- [ ] All tests passing: `npm test`

---

## Complete Workflow Validation

### Final Verification Checklist

Before considering code "complete", verify all three stages:

```bash
# Stage 1: Check TypeScript compilation (JSDoc affects this)
npx tsc --noEmit

# Stage 2: View generated Swagger docs
# Open browser to http://localhost:4000/api-docs

# Stage 3: Run full test suite
npm test -- --coverage

# All three stages verified?
✓ Yes → Ready for code review
✗ No → Fix issues and re-verify
```

### Issues & Resolutions

**Issue**: "Type errors in TypeScript"
```
Solution: Review JSDoc @param and @returns types
- Are type annotations correct?
- Are imported types available?
- Is generic syntax correct?
```

**Issue**: "Swagger doc not showing endpoint"
```
Solution:
1. Verify @swagger comment is present
2. Check syntax at http://editor.swagger.io
3. Verify comments are in JSDoc style /** */
4. Restart server if changes aren't visible
```

**Issue**: "Coverage below 80%"
```
Solution:
1. Run: npm test -- --coverage --verbose
2. Find uncovered lines
3. Add tests for uncovered branches
4. Re-run until coverage meets target
```

**Issue**: "Tests failing with mock errors"
```
Solution:
1. Verify mock is properly configured
2. Check that mock returns expected types
3. Use jest.fn().mockResolvedValue() for async
4. Use jest.fn().mockReturnValue() for sync
5. Clear mocks between tests: jest.clearAllMocks()
```

---

## Quick Workflow Execution

### For New Feature (Complete Example)

**1. Create Service with JSDoc** (5 min):
```typescript
/**
 * Validates user email format and domain
 * @param {string} email - Email address to validate
 * @returns {Promise<boolean>} True if valid email
 * @throws {ValidationError} If email format invalid
 * @example const valid = await validateEmail('user@example.com');
 */
async validateEmail(email: string): Promise<boolean> {
  // Implementation
}
```

**2. Add Swagger Documentation** (5 min):
```typescript
/**
 * @swagger
 * /api/validate-email:
 *   post:
 *     summary: Validate email format and domain
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       200:
 *         description: Validation result
 *         content:
 *           application/json:
 *             schema: { type: object, properties: { valid: { type: boolean } } }
 */
```

**3. Write Unit Tests** (15 min):
```typescript
describe('validateEmail', () => {
  it('should return true for valid email', async () => {
    const result = await validateEmail('user@example.com');
    expect(result).toBe(true);
  });

  it('should throw for invalid email', async () => {
    await expect(validateEmail('invalid'))
      .rejects.toThrow(ValidationError);
  });
});
```

**4. Verify All Stages** (5 min):
```bash
npx tsc --noEmit              # ✓ JSDoc types correct
npm test -- --coverage        # ✓ 100% coverage
# Check http://localhost:4000/api-docs  # ✓ Swagger visible
```

**Result**: Feature is fully documented, tested, and ready for code review.

---

## For AI/Claude Implementation

When asked to implement a feature, MUST follow this sequence:

### Phase 1: Gather Requirements
```
- Understand what needs to be built
- Identify affected modules/files
- Determine dependencies
- Check for similar existing code
```

### Phase 2: Plan Implementation
```
- Outline service/business logic needed
- Identify required endpoints (if any)
- Plan test scenarios
- Check for edge cases
```

### Phase 3: Implementation (JSDoc Stage)
```
- Write service code with complete JSDoc
- Verify TypeScript: npx tsc --noEmit
- Ensure all functions documented
- Include @example tags
```

### Phase 4: API Documentation (Swagger Stage)
```
- If HTTP endpoint: Add @swagger comments
- Define request/response schemas
- Document all status codes
- Verify Swagger UI renders correctly
```

### Phase 5: Testing (Unit Test Stage)
```
- Write comprehensive unit tests
- Cover happy path + errors + edges
- Run: npm test -- --coverage
- Verify coverage ≥ 80%
```

### Phase 6: Validation
```
- TypeScript: npx tsc --noEmit ✓
- Tests: npm test ✓
- Coverage: npm test -- --coverage ✓
- Swagger: Manual UI check ✓
- Code review checklist passed ✓
```

---

## Summary

The three-stage workflow is mandatory for ALL code changes:

1. **JSDoc** - Document intent, parameters, returns, errors
2. **Swagger** - Document API contracts for endpoints
3. **Tests** - Test all paths and verify behavior

This ensures:
- Code is self-documenting ✓
- API contracts are clear ✓
- Behavior is verified ✓
- Regressions are prevented ✓
- Maintainability is high ✓

---

**Document Version**: 1.0
**Last Updated**: 2026-05-04
**Audience**: Developers, AI Agents, Code Reviewers
**Status**: MANDATORY FOR ALL CODE CHANGES
