---
name: jira-task-planner
description: "Creates step-by-step execution plans for JIRA tasks with checkbox tracking. Use when starting a new JIRA task to break down work into concrete, trackable steps. Integrates with existing skills like typescript-react-reviewer for code quality checks."
argument-hint: "<jira-id> <task-type> [task-description]"
allowed-tools: Read Write Bash TodoWrite AskUserQuestion
version: 1.0.0
---

# JIRA Task Planner

Creates comprehensive execution plans for JIRA tasks with step-by-step tracking, integrating with existing workspace skills for quality assurance.

## When to Use

Invoke this skill when:
- Starting a new JIRA task
- Need to break down work into concrete steps
- Want visual progress tracking with checkboxes
- Require integration with code review workflows
- Need task state persistence across sessions

## Workflow

### 1. Gather Task Information

**Inputs Required:**
- JIRA ID (e.g., `TPCTS-807`)
- Task type: `feature`, `bugfix`, or `hotfix`
- Task description (optional - can be inferred from context or JIRA)

**Actions:**
- Construct JIRA URL: `https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}`
- Determine current git branch
- Check if branch exists, create if needed

### 2. Analyze Task Scope

**Questions to Ask:**
- What files/components need to be modified?
- Are there existing tests to update?
- Does this require new dependencies?
- Are there breaking changes?
- What's the acceptance criteria?

**Use existing codebase knowledge:**
- Read relevant files to understand context
- Check existing patterns and conventions
- Identify related code that might be affected

### 3. Create Execution Plan

Break down the task into concrete, atomic steps. Each step should be:
- **Specific**: Clear action to take
- **Measurable**: Know when it's complete
- **Trackable**: Can be marked as done
- **Ordered**: Logical sequence

**Plan Structure:**
```markdown
## Task: {JIRA-ID} - {Brief Description}

**JIRA URL**: https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}
**Type**: feature | bugfix | hotfix
**Branch**: {type}/{JIRA-ID}

### Execution Plan

#### Phase 1: Setup & Analysis
- [ ] Review JIRA requirements
- [ ] Identify affected files/components
- [ ] Check for existing tests
- [ ] Review related code patterns

#### Phase 2: Implementation
- [ ] [Specific implementation task 1]
- [ ] [Specific implementation task 2]
- [ ] [Specific implementation task 3]
...

#### Phase 3: Testing
- [ ] Write/update unit tests
- [ ] Write/update integration tests
- [ ] Manual testing checklist
...

#### Phase 4: Code Review & Quality
- [ ] Run typescript-react-reviewer on changes
- [ ] Address any critical issues
- [ ] Fix performance concerns
- [ ] Ensure testing coverage

#### Phase 5: Finalization
- [ ] Commit and push changes (invoke jira-commit skill)
...
```

### 4. Initialize Progress Tracking

**Use TodoWrite to create visual checklist:**
```javascript
// Each task becomes a todo item
{
  "content": "Review JIRA requirements",
  "activeForm": "Reviewing JIRA requirements",
  "status": "pending"
}
```

**Store in memory:**
```json
// .claude/memory/jira-tasks/{JIRA-ID}.json
{
  "jiraId": "TPCTS-807",
  "jiraUrl": "https://jira-nregprod.merckgroup.com/browse/TPCTS-807",
  "type": "feature",
  "branch": "feature/TPCTS-807",
  "status": "in_progress",
  "createdAt": "2026-05-11T12:00:00Z",
  "plan": {
    "totalTasks": 15,
    "completedTasks": 0,
    "phases": [...]
  },
  "commits": [],
  "reviews": []
}
```

### 5. Execute Step-by-Step

For each task in the plan:

1. **Mark as in_progress** via TodoWrite
2. **Display current task** with context
3. **Execute the task**:
   - Read necessary files
   - Make changes
   - Run relevant commands
4. **Verify completion**:
   - Check if task goal is met
   - Run tests if applicable
5. **Mark as completed** via TodoWrite
6. **Update memory** with progress
7. **Show progress**: `[✅ 3/15 tasks complete]`

**After each checkpoint (phase completion):**
- Summarize what was accomplished
- Ask if user wants to continue or pause
- Save state to memory

### 6. Integration with Existing Skills

**When to invoke other skills:**

| Skill | When to Use | Example |
|-------|-------------|---------|
| `typescript-react-reviewer` | After implementation, before committing | Review all modified TypeScript/React files |
| `code-analysis` | For large refactorings | Analyze impact across codebase |
| `frontend-design` | When creating new UI components | Generate component structure |
| `frontend-patterns` | When implementing common patterns | Validate pattern usage |

**Example integration:**
```markdown
Phase 4: Code Review & Quality
- [x] Implement UserProfile component
- [ ] Run typescript-react-reviewer on src/components/UserProfile.tsx
      → Invoke: "Use typescript-react-reviewer to review src/components/UserProfile.tsx"
- [ ] Address critical issues found
- [ ] Re-review after fixes
```

### 7. Commit with JIRA Reference

**When all implementation is complete (Phase 5):**

Invoke the `jira-commit` skill to handle commit and push:
- Automatically loads JIRA context from memory
- Shows pre-commit review with modified files
- Generates commit message with JIRA reference
- Requests approval before committing and pushing
- Updates memory with commit SHA

**Example invocation:**
```
/commit                            # Recommended: Simple slash command
"Commit my changes for TPCTS-807" # Alternative: Natural language
"Use jira-commit skill"            # Alternative: Explicit skill
```

**Commit message format** (auto-generated by jira-commit):
- Prefix: `feat|fix|hotfix(JIRA-ID): Brief description`
- Body: Bullet points of what was done
- Footer: JIRA URL for traceability

## Output Format

### Initial Plan Output

```markdown
# 📋 JIRA Task Plan: TPCTS-807

**JIRA**: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
**Type**: feature
**Branch**: feature/TPCTS-807
**Status**: Planning complete, ready to execute

## Execution Plan (15 tasks across 5 phases)

### Phase 1: Setup & Analysis (3 tasks)
- [ ] Review JIRA requirements and acceptance criteria
- [ ] Identify affected files: src/components/UserProfile.tsx
- [ ] Check existing test coverage in src/components/__tests__/

### Phase 2: Implementation (6 tasks)
- [ ] Create UserProfile component structure
- [ ] Implement props interface with TypeScript
- [ ] Add loading state handling
- [ ] Add error state handling
- [ ] Implement data fetching logic
- [ ] Style component with existing design system

### Phase 3: Testing (3 tasks)
- [ ] Write unit tests for UserProfile component
- [ ] Write integration tests for data fetching
- [ ] Manual testing checklist (loading, error, success states)

### Phase 4: Code Review & Quality (2 tasks)
- [ ] Run typescript-react-reviewer on changes
- [ ] Address any critical issues or performance concerns

### Phase 5: Finalization (1 task)
- [ ] Commit and push changes (invoke jira-commit skill)

**Ready to start? I'll execute each task and mark it complete as we go.**
```

### Progress Updates

After each task:
```markdown
✅ Task Complete: Review JIRA requirements

**Progress**: 1/15 tasks complete (6%)

**Next task**: Identify affected files: src/components/UserProfile.tsx
```

### Phase Completion

```markdown
🎉 Phase 1 Complete: Setup & Analysis

**Completed tasks**:
- ✅ Review JIRA requirements and acceptance criteria
- ✅ Identified affected files: src/components/UserProfile.tsx
- ✅ Checked existing test coverage

**Progress**: 3/15 tasks complete (20%)

**Next phase**: Implementation (6 tasks)

Continue to Phase 2? (yes/no)
```

## Memory Persistence

Task state is persisted in `.claude/memory/jira-tasks/{JIRA-ID}.json`:

```json
{
  "jiraId": "TPCTS-807",
  "jiraUrl": "https://jira-nregprod.merckgroup.com/browse/TPCTS-807",
  "type": "feature",
  "branch": "feature/TPCTS-807",
  "status": "in_progress",
  "createdAt": "2026-05-11T12:00:00Z",
  "updatedAt": "2026-05-11T14:30:00Z",
  "plan": {
    "totalTasks": 15,
    "completedTasks": 3,
    "phases": [
      {
        "name": "Setup & Analysis",
        "tasks": [
          {"id": 1, "description": "Review JIRA requirements", "status": "completed"},
          {"id": 2, "description": "Identify affected files", "status": "completed"},
          {"id": 3, "description": "Check test coverage", "status": "completed"}
        ],
        "status": "completed"
      },
      {
        "name": "Implementation",
        "tasks": [
          {"id": 4, "description": "Create component structure", "status": "in_progress"},
          ...
        ],
        "status": "in_progress"
      }
    ]
  },
  "commits": [
    {
      "sha": "abc123",
      "message": "feat(TPCTS-807): Initial UserProfile structure",
      "timestamp": "2026-05-11T13:00:00Z"
    }
  ],
  "reviews": []
}
```

## Error Handling

**If branch already exists:**
- Check out existing branch
- Load progress from memory if available
- Ask if user wants to continue or start fresh

**If git is not clean:**
- Show git status
- Ask user to commit or stash changes first
- Do not proceed until working directory is clean

**If JIRA ID format is invalid:**
- Validate format (e.g., PROJECT-NUMBER)
- Ask user to correct and try again

**If task gets stuck:**
- Save current state to memory
- Provide options: skip task, pause workflow, get help
- User can resume later from saved state

## Best Practices

1. **Keep tasks atomic** - Each task should be completable in <30 minutes
2. **Phase breaks** - Give user opportunity to pause after each phase
3. **Save frequently** - Update memory after every completed task
4. **Clear communication** - Always show progress, next steps, and status
5. **Integrate skills** - Use typescript-react-reviewer for quality checks
6. **Git hygiene** - Atomic commits with clear messages and JIRA references

## Example Usage

```
User: /start-jira-task

[Skill invoked with prompts]

JIRA ID: TPCTS-807
Task type: feature

[Skill creates plan]

📋 Plan created with 15 tasks across 5 phases
✅ Branch created: feature/TPCTS-807
📝 Saved to memory: .claude/memory/jira-tasks/TPCTS-807.json

Ready to execute Phase 1: Setup & Analysis (3 tasks)?

[User confirms, execution begins]

▶ Task 1/15: Review JIRA requirements
[Reads JIRA context, summarizes requirements]
✅ Complete (1/15 - 6%)

▶ Task 2/15: Identify affected files
[Analyzes codebase, identifies: src/components/UserProfile.tsx]
✅ Complete (2/15 - 13%)

...

[Continues until all tasks complete or user pauses]
```

## Integration Example with typescript-react-reviewer

```markdown
Phase 4: Code Review & Quality

▶ Task 12/15: Run typescript-react-reviewer on changes
[Automatically invokes typescript-react-reviewer skill]

Using typescript-react-reviewer to review:
- src/components/UserProfile.tsx
- src/components/__tests__/UserProfile.test.tsx

[Review results appear]

## 🚫 Critical Issues (2)
1. Missing key prop in list rendering (UserProfile.tsx:45)
2. State mutation detected (UserProfile.tsx:78)

## ⚡ Performance (1 concern)
1. Component re-renders unnecessarily (wrap with React.memo)

## ✅ Automated Fixes Available
[Fix code snippets provided]

✅ Complete - Issues found, moving to next task

▶ Task 13/15: Address critical issues
[Applies fixes from typescript-react-reviewer]
...
```

## Resume Workflow

If user pauses or session ends:

```bash
# Next session
User: /resume-jira-task TPCTS-807

[Loads from memory]
📋 Resuming: TPCTS-807
📍 Progress: 8/15 tasks complete (53%)
📍 Current phase: Phase 3 - Testing
📍 Next task: Write integration tests for data fetching

Continue from here? (yes/no)
```
