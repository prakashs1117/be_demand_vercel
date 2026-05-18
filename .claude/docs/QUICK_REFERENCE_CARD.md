# Development Workflow Quick Reference Card

> **Print this. Bookmark this. Use this every day.**

---

## The Three-Stage Workflow (MANDATORY)

```
┌─────────────────────────────────────────────────────────┐
│ STAGE 1: JSDoc Comments                   (5-10 min)   │
│ - Write code with complete JSDoc comments             │
│ - @param, @returns, @throws, @example                 │
│ - Verify: npx tsc --noEmit                            │
└─────────────────────────────────────────────────────────┘
                    ↓ THEN
┌─────────────────────────────────────────────────────────┐
│ STAGE 2: Swagger/OpenAPI Docs              (5-10 min)   │
│ - Add @swagger comments to endpoints                   │
│ - Document request/response schemas                    │
│ - Document all HTTP status codes                       │
└─────────────────────────────────────────────────────────┘
                    ↓ THEN
┌─────────────────────────────────────────────────────────┐
│ STAGE 3: Unit Tests                       (15-30 min)   │
│ - Write tests: happy path + errors + edges            │
│ - Coverage: ≥80% (target 100%)                         │
│ - Verify: npm test -- --coverage                       │
└─────────────────────────────────────────────────────────┘
```

---

## JSDoc Template (Copy & Paste)

### Function
```typescript
/**
 * [What this function does]
 *
 * [Optional longer description]
 *
 * @param {Type} paramName - [What parameter means]
 * @returns {Type} [What is returned]
 * @throws {ErrorType} [When error occurs]
 *
 * @example
 * const result = functionName(input);
 */
```

### Class
```typescript
/**
 * [ClassName] - [Purpose]
 *
 * [Description of responsibilities]
 *
 * @example
 * const instance = new ClassName();
 */
export class ClassName {
```

---

## Swagger Template (Copy & Paste)

```typescript
/**
 * @swagger
 * /api/resource:
 *   post:
 *     summary: [What endpoint does]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               field1: { type: string }
 *     responses:
 *       200:
 *         description: Success
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
```

---

## Test Template (Copy & Paste)

```typescript
describe('FunctionName', () => {
  it('should do something when condition', () => {
    // Arrange
    const input = testData;

    // Act
    const result = function(input);

    // Assert
    expect(result).toBe(expected);
  });

  it('should throw when invalid', () => {
    expect(() => function(invalid))
      .toThrow(ErrorType);
  });
});
```

---

## Essential Commands

| Task | Command |
|------|---------|
| **Verify TypeScript** | `npx tsc --noEmit` |
| **Run all tests** | `npm test -- --coverage` |
| **Run specific test** | `npm test -- path/to/file.test.ts` |
| **Watch tests** | `npm test -- --watch` |
| **Validate workflow** | `./scripts/validate-workflow.sh all` |
| **Build project** | `npm run build` |

---

## Quick Checklist: Before Committing Code

- [ ] **Stage 1: JSDoc**
  - All functions documented
  - Types specified
  - Examples provided

- [ ] **Stage 2: Swagger** (if endpoint)
  - Endpoint documented
  - Schemas defined
  - All status codes documented

- [ ] **Stage 3: Tests**
  - All functions tested
  - Coverage ≥80%
  - All tests passing

- [ ] **Validation**
  - `npx tsc --noEmit` ✓
  - `npm test -- --coverage` ✓
  - `./scripts/validate-workflow.sh all` ✓

---

## Where to Find Things

| Need | Find In |
|------|---------|
| **Core principles** | PROJECT_CONSTITUTION.md |
| **Detailed process** | DEVELOPMENT_WORKFLOW.md |
| **Implementation help** | WORKFLOW_IMPLEMENTATION_GUIDE.md |
| **New feature template** | templates/FEATURE_DEVELOPMENT_TEMPLATE.md |
| **Framework overview** | WORKFLOW_FRAMEWORK_SUMMARY.md |
| **Navigation hub** | WORKFLOW_FRAMEWORK_INDEX.md |

---

## Common JSDoc Tags

| Tag | Example |
|-----|---------|
| `@param` | `@param {string} name - User name` |
| `@returns` | `@returns {Promise<User>} The user object` |
| `@throws` | `@throws {ValidationError} If invalid` |
| `@example` | `@example const user = getUser('123');` |
| `@deprecated` | `@deprecated Use newFunction instead` |

---

## Common Swagger Status Codes

| Code | Meaning | Use When |
|------|---------|----------|
| **200** | OK | Request successful |
| **201** | Created | Resource created (POST only) |
| **400** | Bad Request | Invalid input |
| **401** | Unauthorized | Missing/invalid auth |
| **403** | Forbidden | Insufficient permissions |
| **404** | Not Found | Resource doesn't exist |
| **500** | Server Error | Unexpected error |

---

## Test Pattern: Happy Path + Error + Edge

```typescript
describe('methodName', () => {
  // Pattern 1: Happy Path
  it('should return result when given valid input', async () => {
    const result = await method('valid');
    expect(result).toBeDefined();
  });

  // Pattern 2: Error Case
  it('should throw when input invalid', async () => {
    await expect(method(null)).rejects.toThrow();
  });

  // Pattern 3: Edge Case
  it('should handle empty string', async () => {
    const result = await method('');
    expect(result).toBe(expectedBehavior);
  });
});
```

---

## Coverage Levels

| Coverage | Status | Action |
|----------|--------|--------|
| **100%** | ✅ Perfect | Ready to merge |
| **80-99%** | ✅ Good | Good coverage |
| **70-79%** | ⚠️ Acceptable | Add more tests |
| **<70%** | ❌ Below minimum | Not acceptable |

---

## File Naming Convention

| Type | Pattern | Example |
|------|---------|---------|
| **Service** | `{feature}.service.ts` | `user.service.ts` |
| **Routes** | `{feature}.routes.ts` | `user.routes.ts` |
| **Model** | `{Feature}.ts` | `User.ts` |
| **Test** | `{feature}.test.ts` | `user.service.test.ts` |
| **Error** | `{Type}Error.ts` | `ValidationError.ts` |

---

## Feature Implementation Flow

```
1. Copy FEATURE_DEVELOPMENT_TEMPLATE.md
   ↓
2. Write code with JSDoc (Stage 1)
   ↓
3. npx tsc --noEmit ✓
   ↓
4. Add Swagger docs (Stage 2)
   ↓
5. Write tests (Stage 3)
   ↓
6. npm test -- --coverage ✓
   ↓
7. ./scripts/validate-workflow.sh all ✓
   ↓
8. Ready for code review!
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **TypeScript errors** | Check @param/@returns types in JSDoc |
| **Swagger not showing** | Verify @swagger syntax, restart server |
| **Tests failing** | Check mock setup, verify assertions |
| **Coverage too low** | Add tests for uncovered branches |
| **Code review rejected** | Check checklist, verify all stages complete |

---

## Critical Rules (Non-Negotiable)

✅ **MUST HAVE**:
- JSDoc comments on ALL functions
- @param tags for ALL parameters
- @returns tag for ALL return values
- @throws tag for error cases
- At least one @example
- Unit tests for ALL functions
- 80%+ test coverage (target 100%)

❌ **MUST NOT HAVE**:
- console.log() (use logger)
- Hardcoded values (use config)
- Skipped tests (.skip)
- Focused tests (.only)
- Unfinished TODOs without context
- Missing error handling

---

## Dependencies Reference

| Tool | Purpose |
|------|---------|
| **Jest** | Test runner |
| **Supertest** | HTTP testing |
| **TypeScript** | Type checking |
| **mongodb-memory-server** | In-memory MongoDB |
| **ioredis-mock** | In-memory Redis |

---

## Verification Commands (Copy & Paste)

```bash
# All three checks
npx tsc --noEmit && npm test -- --coverage && ./scripts/validate-workflow.sh all

# Individual checks
npx tsc --noEmit           # TypeScript
npm test -- --coverage     # Tests
./scripts/validate-workflow.sh all  # Workflow
```

---

## Test Coverage Goal

```
Target: 100%
├── Error classes: 100%
├── Services: 100%
├── Middleware: 100%
├── Routes/Controllers: 80%+
└── Utilities: 80%+

If you can't reach target, document why.
```

---

## Remember

1. **Documentation First** - Code tells you HOW, docs tell you WHY
2. **Test Everything** - Untested code is broken code
3. **Consistent Standards** - Same patterns everywhere
4. **Quality Over Speed** - Time spent on quality now saves debugging later
5. **Automation Helps** - Use scripts to validate, not manual checking

---

## One-Minute Summary

**Every code change needs**:
1. JSDoc comments
2. Swagger docs (if endpoint)
3. Unit tests

**Before committing, verify**:
- `npx tsc --noEmit` ✓
- `npm test -- --coverage` ✓
- `./scripts/validate-workflow.sh all` ✓

**If you skip any of these, your code will be rejected in review.**

---

## Still Have Questions?

📖 **DEVELOPMENT_WORKFLOW.md** - Detailed instructions
🔧 **WORKFLOW_IMPLEMENTATION_GUIDE.md** - Technical deep dive
📊 **WORKFLOW_FRAMEWORK_SUMMARY.md** - Overview and FAQ

---

**Framework Status**: ✅ ACTIVE & BINDING
**Last Updated**: 2026-05-04
**Never outdated**: Keep this with you always

---

> **This is not a suggestion. This is how we develop code here.**
>
> **Every. Single. Change.**
>
> **JSDoc → Swagger → Tests. Every time. No exceptions.**

---

## Quick Links

- 📋 PROJECT_CONSTITUTION.md - Rules
- 📖 DEVELOPMENT_WORKFLOW.md - Process
- 🔧 WORKFLOW_IMPLEMENTATION_GUIDE.md - Details
- 🎯 FEATURE_DEVELOPMENT_TEMPLATE.md - Template
- 📊 WORKFLOW_FRAMEWORK_SUMMARY.md - Overview
- 📑 WORKFLOW_FRAMEWORK_INDEX.md - Navigation

---

**Print this card. Keep it at your desk. Reference it daily.**

**Your code will thank you.**
