# Feature Development Workflow

Multi-step workflow template for implementing new features from design to deployment.

## Metadata

- **Name**: feature-development
- **Version**: 1.0.0
- **Estimated Duration**: 2-8 hours
- **Agents Required**: architect, developer, tester, reviewer
- **Prerequisites**: Requirements document, design mockups (optional)

## Workflow Steps

### Step 1: Research & Planning (architect)
**Duration**: 30-60 minutes
**Agent**: architect

**Tasks:**
1. Analyze requirements and existing codebase
2. Search for similar implementations in memory
3. Define module boundaries and interfaces
4. Create architecture design document

**Outputs:**
- Architecture design doc
- API contracts
- Data models
- Risk assessment

**Store in**: `.claude/memory/decisions/`

---

### Step 2: Implementation (developer)
**Duration**: 2-6 hours
**Agent**: developer

**Tasks:**
1. Read architecture design from Step 1
2. Implement core functionality
3. Follow coding standards from contexts
4. Add inline documentation

**Outputs:**
- Implemented feature code
- Updated dependencies
- Basic manual testing done

**Store in**: `.claude/memory/tasks/`

---

### Step 3: Testing (tester)
**Duration**: 30-90 minutes
**Agent**: tester

**Tasks:**
1. Review implementation from Step 2
2. Write unit tests for new code
3. Write integration tests
4. Verify test coverage >80%
5. Run full test suite

**Outputs:**
- Unit tests
- Integration tests
- Test coverage report
- Bug reports (if any)

**Store in**: `.claude/memory/analyses/`

---

### Step 4: Code Review (reviewer)
**Duration**: 20-40 minutes
**Agent**: code-review-frontend (or equivalent)

**Tasks:**
1. Review code quality
2. Check for security vulnerabilities
3. Verify accessibility compliance
4. Validate performance
5. Ensure documentation is complete

**Outputs:**
- Code review report
- Required fixes list
- Approval/rejection

**Store in**: `.claude/memory/feedback/`

---

### Step 5: Refinement (developer)
**Duration**: 30-120 minutes
**Agent**: developer

**Tasks:**
1. Address review feedback
2. Fix identified bugs
3. Refactor as needed
4. Update tests

**Outputs:**
- Fixed code
- Updated tests
- Response to review comments

---

### Step 6: Final Verification (reviewer)
**Duration**: 15-30 minutes
**Agent**: reviewer

**Tasks:**
1. Verify all feedback addressed
2. Run final checks
3. Approve for merge/deployment

**Outputs:**
- Final approval
- Deployment checklist

---

## Success Criteria

- [ ] All tests passing
- [ ] Code review approved
- [ ] Test coverage >80%
- [ ] No critical security issues
- [ ] Accessibility requirements met
- [ ] Documentation complete
- [ ] Performance benchmarks met

## Execution

### Manual Execution
```bash
# Step 1
"Act as architect agent and create design for [feature]"

# Step 2
"Act as developer agent and implement [feature] based on design"

# Step 3
"Act as tester agent and create tests for [feature]"

# Step 4
"Use code-review-frontend agent to review [feature]"

# Step 5
"Act as developer and address review feedback"

# Step 6
"Final review of [feature]"
```

### Automated Execution (Future)
```bash
# (When workflow engine is implemented)
claude-assistant workflow run feature-development --feature="user-authentication"
```

## Workflow Variations

### Quick Feature (Low Complexity)
Skip: Step 1 (architecture)
Combine: Steps 2 & 3

### Critical Feature (High Risk)
Add: Security audit after Step 4
Add: Performance profiling after Step 5

### UI Feature
Add: Design review (Step 0)
Add: Accessibility deep-dive (Step 4.5)

## Dependencies

**Agents:**
- system-architect
- coder/developer
- tester
- code-review-frontend

**Contexts:**
- `.claude/contexts/typescript-best-practices.md`
- `.claude/contexts/react-patterns.md`
- `.claude/contexts/accessibility-guidelines.md`

## Memory Storage

After completion, store:
```json
{
  "workflowId": "feature-dev-YYYYMMDD-HHMMSS",
  "feature": "feature-name",
  "duration": "actual-duration",
  "stepsCompleted": 6,
  "outcome": "success|failure",
  "learnings": [
    "what worked well",
    "what could improve"
  ],
  "pattern": "store successful pattern if reusable"
}
```

Location: `.claude/memory/learnings/workflow-feature-dev-[date].json`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Tests failing after implementation | Return to Step 5, fix issues |
| Architecture unclear | Return to Step 1, clarify design |
| Review reveals major issues | Return to Step 2, refactor |
| Performance issues | Add profiling step, optimize |

## Related Workflows

- `bug-fix-workflow.md` - For fixing bugs
- `refactor-workflow.md` - For refactoring existing code
- `security-audit-workflow.md` - For security reviews
