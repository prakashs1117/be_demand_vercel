# Project Constitution

## Mission & Core Principles

This document establishes the foundational principles, standards, and processes that govern all development in this project.

**Mission**: Build a scalable, maintainable Node.js + Express + MongoDB + Redis backend with industry-best testing practices, comprehensive documentation, and clear code quality standards.

---

## Core Development Principles

### 1. Documentation-First Development

Every line of code serves a purpose. That purpose must be documented.

**Principle**: Comprehensive JSDoc comments are not optional—they are required for all public APIs, services, and complex logic.

**Implementation**:
- All functions have JSDoc comments with @param, @returns, @throws, @example
- All classes have JSDoc explaining purpose and usage
- Complex algorithms have inline comments explaining "why"
- Error cases are documented
- Usage patterns provided

**Rationale**: Code is read 10x more often than written. Future developers (including future you) need to understand intent without reading implementation.

---

### 2. API Contract Clarity

Every API endpoint has a published contract.

**Principle**: All HTTP endpoints are documented in Swagger/OpenAPI with complete request/response schemas.

**Implementation**:
- All endpoints have Swagger documentation
- Request schemas define required fields and types
- Response schemas cover all HTTP status codes (200, 400, 401, 403, 404, 500)
- Authentication requirements specified
- Error responses clearly documented

**Rationale**: Frontend teams, API clients, and tools depend on clear contracts. Swagger documentation enables:
- Auto-generated SDK clients
- Integration testing against documented behaviors
- Clear error handling expectations
- Reduced integration issues

---

### 3. Quality Assurance Through Testing

Code without tests is unmaintainable code.

**Principle**: New code must have comprehensive unit tests. Coverage minimum is 80%, target is 100%.

**Implementation**:
- All functions have corresponding unit tests
- Happy path + error paths + edge cases tested
- Tests use proper mocking (not integration tests for unit tests)
- Test structure follows AAA pattern (Arrange-Act-Assert)
- Integration tests cover cross-module interactions

**Rationale**: Tests serve multiple purposes:
1. Verify code behaves as documented
2. Prevent regressions during refactoring
3. Serve as runnable documentation
4. Enable confident refactoring and maintenance

---

### 4. Code Consistency & Maintainability

Consistent code is maintainable code.

**Principle**: All code follows the same patterns, conventions, and structure.

**Implementation**:
- Use path aliases consistently (@modules, @shared, @config, @database)
- Error handling follows established patterns
- Service classes follow the same interface structure
- Tests use the same mock factories and patterns
- Naming conventions consistent (camelCase for functions, PascalCase for classes)

**Rationale**: When all code looks similar, new developers can understand patterns faster and contribute consistent additions.

---

## Mandatory Workflow

### Three-Stage Workflow: JSDoc → Swagger → Tests

This workflow is **MANDATORY** for all code changes:

```
┌─────────────────────────────────────────────────────────┐
│  STAGE 1: JSDoc Comments                               │
│  - Document what the code does                         │
│  - Document parameters and return types                │
│  - Document errors and edge cases                      │
│  - Provide usage examples                              │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│  STAGE 2: Swagger/OpenAPI Documentation                │
│  - Document API contracts                              │
│  - Define request/response schemas                     │
│  - Document all HTTP status codes                      │
│  - Specify authentication and authorization            │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│  STAGE 3: Unit Tests                                   │
│  - Test happy path                                     │
│  - Test error cases                                    │
│  - Test edge cases                                     │
│  - Verify coverage ≥ 80%                               │
└─────────────────────────────────────────────────────────┘
                           ↓
                    ✓ COMPLETE ✓
```

**Non-Negotiable Rule**: Code that skips any stage will not be accepted. This includes:
- Code without JSDoc comments → Not accepted
- Code without Swagger documentation (for endpoints) → Not accepted
- Code without corresponding tests → Not accepted

---

## Quality Standards

### Code Quality

**TypeScript**: All code must be TypeScript with `strict: false` allowing gradual typing.
- All external types properly specified
- Type inference used where appropriate
- No `any` types unless necessary with explanation

**Naming Conventions**:
- Functions: `camelCase` (e.g., `getUserById`)
- Classes: `PascalCase` (e.g., `UserService`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `MAX_LOGIN_ATTEMPTS`)
- Private properties: `_camelCase` (e.g., `_cache`)
- File names: `kebab-case.ts` (e.g., `user.service.ts`)

**Error Handling**:
- Always use custom error classes (AppError, ValidationError, UnauthorizedError, etc.)
- Never use generic `Error`
- Errors must be thrown with meaningful messages
- Error handlers must use try-catch or `.catch()`

**Code Patterns**:
- Services use dependency injection
- Controllers delegate to services
- Middleware is pure functions
- Async/await for all asynchronous code (no `.then()` chains)
- Proper resource cleanup (database connections, timeouts, etc.)

### Documentation Quality

**JSDoc Requirements**:
- Every public function/method
- Every class
- Every exported constant or type
- Every complex algorithm
- Every error condition

**Swagger Requirements**:
- Every HTTP endpoint
- Complete request/response schemas
- All HTTP status codes
- Authentication/authorization info
- Error response examples

**Code Comments**:
- Explain "why", not "what"
- Complex logic documented
- Temporary workarounds noted with reason
- TODO comments must have context

### Test Quality

**Test Requirements**:
- Tests are isolated (no interdependencies)
- Tests are deterministic (same input = same output)
- Tests use proper mocking for external dependencies
- Tests follow AAA pattern
- Tests have descriptive names
- Coverage ≥ 80% for new code, target 100%

**Test Types**:
- Unit tests (fast, isolated)
- Integration tests (with test doubles)
- E2E tests (with real services, for critical paths)

---

## Testing Strategy: The Testing Pyramid

```
        /\          ← E2E Tests (5-10%)
       /  \           Real workflow testing
       ----
      /    \        ← Integration Tests (20-30%)
     /      \        Component interactions
    /________\       mongodb-memory-server, ioredis-mock
   /          \
  /            \    ← Unit Tests (60-70%)
 /              \    Individual functions
/______________\    Mocked dependencies
```

### Unit Tests (60-70% of test suite)
- Test individual functions in isolation
- Mock all external dependencies
- Fast execution (milliseconds)
- Run on every code change
- Mocking strategy: jest.fn(), mock factories

### Integration Tests (20-30% of test suite)
- Test component interactions
- Use test doubles (mongodb-memory-server, ioredis-mock)
- Slower execution (seconds)
- Run in CI/CD pipeline
- Validate cross-module data flow

### E2E Tests (5-10% of test suite)
- Test complete workflows end-to-end
- Use real services or staging environment
- Slowest execution (minutes)
- Run before production deployment
- Validate real-world scenarios

---

## Tools & Technologies

### Required Tools

**Code Quality**:
- TypeScript v5+ for type safety
- Jest v29+ for testing
- Supertest for HTTP testing
- ESLint/Prettier for code formatting (if configured)

**Testing Infrastructure**:
- mongodb-memory-server for isolated MongoDB tests
- ioredis-mock for isolated Redis tests
- Jest for test runner and mocking

**Documentation**:
- Swagger/OpenAPI for API documentation
- JSDoc for code documentation
- Markdown for project documentation

**Version Control**:
- Git with conventional commits
- PR reviews required before merge
- Branch protection on main branch

---

## Definition of Done

Code is considered "done" when:

- [ ] **Code Complete**
  - [ ] All requirements implemented
  - [ ] No console.log() (use logger)
  - [ ] No hardcoded values (use config)
  - [ ] Error handling is comprehensive

- [ ] **JSDoc Complete**
  - [ ] All public functions documented
  - [ ] Parameters documented with types
  - [ ] Return types documented
  - [ ] Errors (@throws) documented
  - [ ] Usage examples provided (@example)

- [ ] **Swagger Complete** (if API endpoint)
  - [ ] Endpoint documented in Swagger
  - [ ] Request schema defined
  - [ ] Response schema defined
  - [ ] All status codes documented
  - [ ] Authentication specified

- [ ] **Tests Complete**
  - [ ] Unit tests written and passing
  - [ ] Happy path covered
  - [ ] Error paths covered
  - [ ] Edge cases covered
  - [ ] Coverage ≥ 80%

- [ ] **Code Review**
  - [ ] Changes reviewed for quality
  - [ ] JSDoc comments verified
  - [ ] Swagger docs verified
  - [ ] Tests verified comprehensive
  - [ ] No TODO comments without context

- [ ] **Ready to Merge**
  - [ ] All CI checks passing
  - [ ] Coverage thresholds met
  - [ ] Code review approved
  - [ ] Documentation complete

---

## Development Process

### For New Features

1. **Create Issue** with requirements and acceptance criteria
2. **Plan Implementation** - architecture review if complex
3. **Implement Feature** following three-stage workflow
4. **Write Tests** ensuring comprehensive coverage
5. **Create PR** with clear description linking to issue
6. **Code Review** verifying all standards met
7. **Merge to Main** after approval and CI checks
8. **Deploy** to appropriate environment

### For Bug Fixes

1. **Identify Bug** with reproduction steps
2. **Write Regression Test** that fails with current code
3. **Fix Bug** with minimal changes
4. **Verify Test Passes** with fix in place
5. **Update Documentation** if behavior changes
6. **Create PR** describing bug and fix
7. **Merge & Deploy** after review

### For Refactoring

1. **Verify Tests Exist** for code being refactored
2. **Refactor Code** without changing behavior
3. **Run Full Test Suite** to ensure no regressions
4. **Update Documentation** if interface changes
5. **Create PR** describing refactoring rationale
6. **Merge** after verification

---

## Project Structure

```
nodebeexpress/
├── src/                           # Source code
│   ├── config/                    # Configuration (env, database, redis)
│   ├── database/                  # Database connections & tenant management
│   ├── modules/                   # Feature modules
│   │   ├── auth/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── middlewares/
│   │   │   └── __tests__/
│   │   └── users/
│   │       ├── routes/
│   │       ├── services/
│   │       ├── models/
│   │       └── __tests__/
│   ├── shared/                    # Shared utilities
│   │   ├── errors/                # Custom error classes
│   │   ├── middlewares/           # Global middlewares
│   │   └── utils/                 # Utilities (logger, validators, etc)
│   └── app.ts                     # Express app setup
├── tests/                         # Test infrastructure
│   ├── helpers/                   # Test helpers
│   ├── mocks/                     # Mock factories
│   ├── integration/               # Integration tests
│   ├── setup.ts                   # Jest setup
│   └── __mocks__/                 # Jest module mocks
├── templates/                     # Development templates
├── scripts/                       # Automation scripts
├── DEVELOPMENT_WORKFLOW.md        # Mandatory workflow
├── PROJECT_CONSTITUTION.md        # This file
├── jest.config.js                 # Jest configuration
├── tsconfig.json                  # TypeScript configuration
└── package.json                   # Dependencies & scripts
```

---

## Code Review Checklist

**For Every Pull Request, Verify**:

**Functionality**
- [ ] Feature/fix works as intended
- [ ] No unintended side effects
- [ ] Error handling is comprehensive
- [ ] Performance is acceptable

**Code Quality**
- [ ] Code follows project patterns
- [ ] No code duplication
- [ ] Proper TypeScript typing
- [ ] No hardcoded values
- [ ] No console.log() statements

**Documentation**
- [ ] JSDoc comments complete
- [ ] Swagger docs updated (if endpoint)
- [ ] Comments explain "why", not "what"
- [ ] README updated if needed

**Testing**
- [ ] Tests comprehensive and passing
- [ ] Happy path tested
- [ ] Error paths tested
- [ ] Edge cases tested
- [ ] Coverage ≥ 80%

**Security & Best Practices**
- [ ] No secrets in code
- [ ] Input validation present
- [ ] SQL/NoSQL injection prevention
- [ ] CORS configured properly
- [ ] Authentication/authorization correct

---

## Performance & Scalability

### Performance Guidelines

**Database**:
- Use indexes appropriately
- Avoid N+1 queries
- Batch operations when possible
- Connection pooling enabled

**Redis**:
- Use for caching frequently accessed data
- Set appropriate TTLs
- Clean up expired keys
- Use transactions for atomic operations

**API**:
- Response time target: < 200ms for average request
- Cache static content
- Paginate large result sets
- Use compression

### Scalability Considerations

**Multi-Tenancy**:
- Separate database per tenant
- Automatic connection management
- Tenant isolation in data access

**Concurrency**:
- Async/await for I/O operations
- Promise.all() for parallel operations
- Proper error handling in concurrent code

**Monitoring**:
- Request/response logging
- Error tracking
- Performance metrics
- Health checks

---

## Continuous Improvement

### Regular Reviews

**Monthly**:
- Review test coverage trends
- Analyze error patterns
- Performance metrics review

**Quarterly**:
- Architecture review
- Technology stack evaluation
- Security audit
- Documentation review

### Process Improvements

When improving processes:
1. Document current state
2. Identify pain points
3. Propose solution with rationale
4. Create experimental branch
5. Test with team
6. Document new process
7. Roll out gradually
8. Gather feedback

---

## Questions & Escalation

**Development Questions**:
- Refer to DEVELOPMENT_WORKFLOW.md
- Check TESTING_GUIDE.md
- Review existing similar code
- Ask team lead if unclear

**Process Questions**:
- Refer to this PROJECT_CONSTITUTION.md
- Discuss in team sync
- Escalate if conflicts arise

**Technical Decisions**:
- Document decision in ADR (Architecture Decision Record)
- Discuss with team
- Update PROJECT_CONSTITUTION.md if policy change

---

## Acknowledgment

By committing code to this project, you agree to follow this constitution.

This constitution is binding for all developers and enforced through:
1. Code review process
2. CI/CD pipeline checks
3. Automated validation scripts
4. Team accountability

---

**Document Version**: 1.0
**Last Updated**: 2026-05-04
**Status**: ACTIVE & BINDING

**Maintained By**: Development Team
**Review Frequency**: Quarterly
