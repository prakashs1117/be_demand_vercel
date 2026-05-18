# Feature Development Template

> **IMPORTANT**: This template must be followed for EVERY new feature, bug fix, or code modification.
> The three-stage workflow is MANDATORY: JSDoc → Swagger → Unit Tests

---

## Feature Information

- **Feature Name**: ___________________________________
- **Description**: ___________________________________
- **Module/Component**: ______________________________
- **Date Started**: ___________________________________
- **Developer**: _____________________________________

---

## Stage 1: Code Implementation with JSDoc ✓

### 1.1 Create Service/Business Logic File

**File**: `src/modules/{feature}/services/{feature}.service.ts`

```typescript
/**
 * {Feature} Service
 *
 * This service handles [brief description of what it does].
 *
 * Key responsibilities:
 * - [Responsibility 1]
 * - [Responsibility 2]
 * - [Responsibility 3]
 *
 * @example
 * const service = new {Feature}Service(dependencies);
 * const result = await service.method(params);
 */
export class {Feature}Service {
  /**
   * [Method description]
   *
   * [Longer explanation if needed]
   *
   * @param {Type} paramName - Description of parameter
   * @returns {Promise<ReturnType>} Description of what is returned
   * @throws {ErrorType} When [specific error condition]
   *
   * @example
   * const result = await service.methodName('input');
   * console.log(result); // Output description
   */
  async methodName(paramName: string): Promise<ReturnType> {
    // Implementation here
  }
}
```

### 1.2 JSDoc Checklist

- [ ] Service class has complete JSDoc with description
- [ ] Every public method has JSDoc comments
- [ ] All parameters documented with @param
- [ ] Return types documented with @returns
- [ ] Errors documented with @throws
- [ ] Usage examples provided with @example
- [ ] Complex logic has inline comments (// explanation)
- [ ] File passes `npx tsc --noEmit` (no TypeScript errors)

---

## Stage 2: Swagger/OpenAPI Documentation ✓

### 2.1 Add Swagger to Route Handler

**File**: `src/modules/{feature}/routes/{feature}.routes.ts`

```typescript
/**
 * @swagger
 * /api/{feature}:
 *   post:
 *     summary: [Brief endpoint description]
 *     description: [Longer description of what this endpoint does]
 *     tags:
 *       - {Feature}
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
 *                 description: What is field1 for
 *                 example: "example-value"
 *               field2:
 *                 type: number
 *                 description: What is field2 for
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
 *                 name:
 *                   type: string
 *       400:
 *         description: Invalid request format
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Internal server error
 */
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    // Implementation
  } catch (error) {
    next(error);
  }
});
```

### 2.2 Swagger Checklist

- [ ] All endpoints have Swagger documentation
- [ ] Request body schema defined with required fields
- [ ] Request parameters documented
- [ ] Response schema defined for successful response (200)
- [ ] Error responses documented (400, 401, 403, 404, 500)
- [ ] Authentication requirements specified
- [ ] Examples provided in schemas
- [ ] Swagger UI shows endpoint correctly (verify at /api-docs)

---

## Stage 3: Unit Tests ✓

### 3.1 Create Service Test File

**File**: `src/modules/{feature}/services/__tests__/{feature}.service.test.ts`

```typescript
/**
 * Unit Tests for {Feature}Service
 *
 * Tests the complete {feature} functionality including:
 * - [Feature aspect 1]
 * - [Feature aspect 2]
 * - Error handling and edge cases
 *
 * @see src/modules/{feature}/services/{feature}.service.ts
 * @see DEVELOPMENT_WORKFLOW.md for test patterns
 */

import { {Feature}Service } from '../{feature}.service';
import { createMockModel } from '../../../mocks/models.mock';

describe('{Feature}Service', () => {
  let service: {Feature}Service;
  let mockDependency: jest.Mocked<any>;

  beforeEach(() => {
    mockDependency = createMockModel();
    service = new {Feature}Service(mockDependency);
  });

  describe('methodName', () => {
    // Happy path test
    it('should successfully do something', async () => {
      // Arrange
      const input = 'test-input';
      const expectedOutput = { id: '1', name: 'Test' };
      mockDependency.findOne.mockResolvedValue(expectedOutput);

      // Act
      const result = await service.methodName(input);

      // Assert
      expect(result).toEqual(expectedOutput);
      expect(mockDependency.findOne).toHaveBeenCalledWith(input);
    });

    // Error case test
    it('should throw error when [condition]', async () => {
      // Arrange
      const input = 'invalid-input';
      mockDependency.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.methodName(input))
        .rejects.toThrow(NotFoundError);
    });

    // Edge case test
    it('should handle edge case [description]', async () => {
      // Arrange
      const edgeCase = '';

      // Act & Assert
      await expect(service.methodName(edgeCase))
        .rejects.toThrow(ValidationError);
    });
  });
});
```

### 3.2 Integration Test (if applicable)

**File**: `tests/integration/{feature}.integration.test.ts`

```typescript
/**
 * Integration Tests for {Feature} Routes
 *
 * Tests the full HTTP flow from request to response
 *
 * @see src/modules/{feature}/routes/{feature}.routes.ts
 */

import supertest from 'supertest';
import app from '../../../src/app';

describe('POST /api/{feature}', () => {
  it('should successfully handle request', async () => {
    // Arrange
    const payload = { field1: 'value', field2: 123 };

    // Act
    const response = await supertest(app)
      .post('/api/{feature}')
      .set('Authorization', `Bearer ${validToken}`)
      .send(payload);

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id');
  });

  it('should return 400 for invalid request', async () => {
    // Arrange
    const invalidPayload = { field1: '' }; // Missing required field

    // Act
    const response = await supertest(app)
      .post('/api/{feature}')
      .send(invalidPayload);

    // Assert
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });
});
```

### 3.3 Test Coverage Checklist

- [ ] Happy path tested (normal operation)
- [ ] Error cases tested (expected errors)
- [ ] Edge cases tested (boundary conditions)
- [ ] Invalid inputs tested
- [ ] Service unit tests created and passing
- [ ] Integration tests created and passing (if applicable)
- [ ] Controller/route tests created and passing (if applicable)
- [ ] Test coverage ≥ 80% for new code
- [ ] All tests passing: `npm test -- --coverage`
- [ ] No console.log() in tests (use proper assertions)

---

## Verification Checklist

### Before Commit

- [ ] **Code Quality**
  - [ ] TypeScript compilation: `npx tsc --noEmit` ✓
  - [ ] No console.log() statements (use logger)
  - [ ] No hardcoded values (use config/env)
  - [ ] Error handling is consistent
  - [ ] Comments explain WHY, not WHAT

- [ ] **JSDoc**
  - [ ] All functions have JSDoc comments
  - [ ] Parameters documented with types
  - [ ] Return types documented
  - [ ] Examples provided

- [ ] **Swagger**
  - [ ] Endpoints documented in Swagger
  - [ ] Schemas defined for request/response
  - [ ] Error responses documented
  - [ ] Swagger UI displays correctly

- [ ] **Testing**
  - [ ] All tests passing: `npm test` ✓
  - [ ] Coverage acceptable: `npm test -- --coverage`
  - [ ] No skipped tests (.skip)
  - [ ] No focused tests (.only)

- [ ] **Documentation**
  - [ ] README updated if needed
  - [ ] API documentation accurate
  - [ ] Complex logic documented

### Validation Commands

```bash
# Check TypeScript
npx tsc --noEmit

# Run all tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- src/modules/{feature}/services/__tests__/{feature}.service.test.ts

# Check code style (if linter configured)
npm run lint

# View Swagger UI (if server running)
open http://localhost:4000/api-docs
```

---

## Commit Message Template

```
feat({feature}): Add {feature} functionality

- Implement {Feature}Service with [description]
- Add {count} unit tests with 100% coverage
- Document endpoints in Swagger
- Add JSDoc comments for all public methods

Follows DEVELOPMENT_WORKFLOW.md:
✓ JSDoc comments added
✓ Swagger documentation added
✓ Unit tests created and passing
```

---

## Common Issues & Solutions

### Issue: "Missing JSDoc comment"

**Solution**: Add JSDoc before every function:
```typescript
/**
 * Function description
 * @param {Type} name - Description
 * @returns {ReturnType} Description
 * @example const result = func(input);
 */
function myFunction(name: string): string {}
```

### Issue: "Tests not covering error paths"

**Solution**: Add explicit error case tests:
```typescript
it('should throw ErrorType when [condition]', async () => {
  // Test specific error
  await expect(func(invalidInput))
    .rejects.toThrow(ErrorType);
});
```

### Issue: "Swagger not showing up in UI"

**Solution**: Verify:
1. Swagger JSON is valid (use http://editor.swagger.io)
2. Route file has @swagger comments
3. Server is running and `/api-docs` is accessible
4. Regenerate: `npm run swagger` (if script exists)

### Issue: "Coverage below threshold"

**Solution**:
1. Identify untested code: `npm test -- --coverage --coverageReporters=text`
2. Add tests for uncovered branches
3. Verify all if/else paths are tested

---

## Questions?

Refer to:
- **DEVELOPMENT_WORKFLOW.md** - Detailed workflow requirements
- **TESTING_GUIDE.md** - How to write tests
- **Existing code** - Use as examples (follow same patterns)
- **Project JSDoc** - Code documentation examples

---

**Template Version**: 1.0
**Last Updated**: 2026-05-04
**Status**: ACTIVE - Required for all feature development
