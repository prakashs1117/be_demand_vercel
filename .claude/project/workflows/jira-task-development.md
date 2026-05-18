# JIRA-Driven Development Workflow

**Version**: 1.0.0
**Last Updated**: 2026-05-11

## Overview

This workflow guides developers through executing JIRA tasks with step-by-step planning, visual progress tracking, and automated quality checks. It integrates with the workspace's skills system, memory persistence, and existing code review processes.

## Workflow Steps

### 1. Initiate Task

**Command**: `/start-jira-task`

**Prompts**:
- JIRA ID (e.g., `TPCTS-807`)
- Task type: `feature`, `bugfix`, or `hotfix`
- Task description (optional - can be inferred)

**Automated Actions**:
- Constructs JIRA URL: `https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}`
- Creates branch: `feature/TPCTS-807`, `bugfix/TPCTS-807`, or `hotfix/TPCTS-807`
- Checks out new branch
- Initializes memory: `.claude/memory/jira-tasks/{JIRA-ID}.json`

**Example**:
```
User: /start-jira-task

Claude: What is the JIRA ID for this task?
User: TPCTS-807

Claude: Is this a feature, bugfix, or hotfix?
User: feature

Claude:
✅ JIRA URL: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
✅ Branch created: feature/TPCTS-807
✅ Memory initialized: .claude/memory/jira-tasks/TPCTS-807.json

Ready to analyze task scope...
```

### 2. Analyze Task Scope

**Automated Analysis**:
- Reads relevant files to understand context
- Identifies components/files that need modification
- Checks existing tests
- Reviews dependencies
- Analyzes acceptance criteria

**Questions Asked**:
- What files/components need modification?
- Are there existing tests to update?
- Does this require new dependencies?
- Are there breaking changes?
- What's the acceptance criteria?

**Output**:
```markdown
## Task Analysis: TPCTS-807

**Affected Files**:
- src/components/UserProfile.tsx (new)
- src/components/__tests__/UserProfile.test.tsx (new)
- src/types/user.ts (update)

**Existing Tests**: None found, will create new tests

**Dependencies**: No new dependencies required

**Acceptance Criteria**:
1. Display user name and avatar
2. Show loading state while fetching
3. Handle error states gracefully
4. 90%+ test coverage
```

### 3. Create Execution Plan

**Plan Structure**:
- Phase 1: Setup & Analysis
- Phase 2: Implementation
- Phase 3: Testing
- Phase 4: Code Review & Quality
- Phase 5: Documentation & Commit

**Example Plan**:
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
- [ ] Commit with JIRA ID and create PR

**Ready to start? I'll execute each task and mark it complete as we go.**
```

**TodoWrite Integration**:
Each task is added to TodoWrite for visual tracking:
```json
{
  "content": "Review JIRA requirements",
  "activeForm": "Reviewing JIRA requirements",
  "status": "pending"
}
```

### 4. Execute Step-by-Step

**Execution Loop**:
For each task in the plan:

1. **Mark as in_progress**:
```
▶ Task 1/15: Review JIRA requirements
Status: in_progress
```

2. **Execute the task**:
- Read necessary files
- Make changes
- Run relevant commands

3. **Verify completion**:
- Check if task goal is met
- Run tests if applicable

4. **Mark as completed**:
```
✅ Task Complete: Review JIRA requirements
Progress: 1/15 tasks complete (6%)

Next task: Identify affected files
```

5. **Update memory**:
```json
{
  "plan": {
    "completedTasks": 1,
    "phases": [
      {
        "tasks": [
          {"id": 1, "status": "completed"}
        ]
      }
    ]
  }
}
```

**Phase Completion**:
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

### 5. Integrate Quality Checks

**Phase 4: Code Review & Quality**

When execution reaches Phase 4, automatically invoke `typescript-react-reviewer` skill:

```markdown
▶ Task 12/15: Run typescript-react-reviewer on changes

Using typescript-react-reviewer to review:
- src/components/UserProfile.tsx
- src/components/__tests__/UserProfile.test.tsx

[Review results appear with automated fixes]

## 🚫 Critical Issues (2)
1. Missing key prop in list rendering (UserProfile.tsx:45)
   ✅ Automated Fix:
   ```typescript
   // Before
   {items.map((item) => <div>{item.name}</div>)}

   // After
   {items.map((item) => <div key={item.id}>{item.name}</div>)}
   ```

2. State mutation detected (UserProfile.tsx:78)
   ✅ Automated Fix:
   ```typescript
   // Before
   items.push(newItem);
   setItems(items);

   // After
   setItems([...items, newItem]);
   ```

✅ Complete - Issues found, moving to next task

▶ Task 13/15: Address critical issues
[Applies fixes from typescript-react-reviewer]
```

### 6. Commit and Push with JIRA Context

**Phase 5: Finalization** automatically invokes the `jira-commit` skill:

**Workflow**:
1. Skill reads JIRA context from `.claude/memory/jira-tasks/{JIRA-ID}.json`
2. Analyzes `git status` to identify modified files
3. Generates commit message with JIRA reference
4. Displays pre-commit review screen:
   - JIRA ID, title, description
   - List of modified files with status markers (M, A, D, R)
   - Proposed commit message
5. Asks for approval: "Approve commit and push to remote?"
6. If approved:
   - Commits changes
   - Pushes to remote branch
   - Updates memory with commit SHA
7. Shows success message and reminds developer to create PR manually

**Commit Message Format** (auto-generated):
```
<type>(JIRA-ID): Brief description

- Bullet point of what was done
- Bullet point of what was done
- Bullet point of what was done

JIRA: https://jira-nregprod.merckgroup.com/browse/JIRA-ID
```

**Type Prefixes**:
- `feat` - New feature
- `fix` - Bug fix
- `hotfix` - Critical production fix

**Manual Invocation**:
```
/commit                             # Recommended: Auto-detects JIRA ID from branch
"Commit my changes for TPCTS-807"  # Alternative: Natural language
"Use jira-commit skill"             # Alternative: Explicit skill invocation
```

**Example Flow**:
```markdown
▶ Task 15/15: Commit and push changes

📋 Pre-Commit Review
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

JIRA: TPCTS-807
Title: Implement user profile component
Description: Create reusable UserProfile component...

Modified Files (3):
  M  src/components/UserProfile.tsx
  M  src/components/__tests__/UserProfile.test.tsx
  A  src/types/user.ts

Proposed Commit Message:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
feat(TPCTS-807): Implement user profile component

- Add UserProfile component with props validation
- Implement loading and error states
- Add unit tests with 95% coverage
- Add TypeScript types for user data

JIRA: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Approve commit and push to remote? (yes/no)

User: yes

✅ Committed: abc123f
✅ Pushed to origin/feature/TPCTS-807

Your changes are now on the remote branch.
Create a PR manually when ready (e.g., to release/dev).
```

## Memory Persistence

**Location**: `.claude/memory/jira-tasks/{JIRA-ID}.json`

**Structure**:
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
    "completedTasks": 8,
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
          {"id": 4, "description": "Create component structure", "status": "completed"},
          {"id": 5, "description": "Implement props interface", "status": "completed"},
          {"id": 6, "description": "Add loading state", "status": "completed"},
          {"id": 7, "description": "Add error state", "status": "completed"},
          {"id": 8, "description": "Implement data fetching", "status": "in_progress"},
          {"id": 9, "description": "Style component", "status": "pending"}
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

## Resume Workflow

If a session ends or developer pauses work:

```bash
User: /resume-jira-task TPCTS-807

[Loads from memory]
📋 Resuming: TPCTS-807
📍 Progress: 8/15 tasks complete (53%)
📍 Current phase: Phase 2 - Implementation
📍 Next task: Implement data fetching logic

Continue from here? (yes/no)
```

## Integration with Skills

| Skill | When Invoked | Purpose |
|-------|--------------|---------|
| `jira-task-planner` | Automatically at workflow start | Create execution plan, track progress |
| `typescript-react-reviewer` | Phase 4: Code Review & Quality | Identify issues, provide automated fixes |
| `code-analysis` | Large refactorings | Analyze impact across codebase |
| `frontend-design` | New UI components | Generate component structure |
| `frontend-patterns` | Pattern implementation | Validate pattern usage |

## Error Handling

### Branch Already Exists
```
⚠️  Branch 'feature/TPCTS-807' already exists
📂 Checking for existing progress...
✅ Found saved progress: 8/15 tasks complete

Options:
1. Continue from where you left off
2. Start fresh (will archive existing progress)

Choice: 1

✅ Resuming from task 9/15...
```

### Git Not Clean
```
⚠️  Working directory has uncommitted changes:
  M src/components/Header.tsx
  M src/utils/api.ts

Please commit or stash changes before starting a new JIRA task.

Commands:
  git stash                    # Save changes temporarily
  git commit -am "message"     # Commit changes
```

### Invalid JIRA ID Format
```
❌ Invalid JIRA ID format: "tpcts807"

Expected format: PROJECT-NUMBER
Examples:
  ✅ TPCTS-807
  ✅ BUG-123
  ✅ HOTFIX-456

Please try again with a valid JIRA ID.
```

## Best Practices

### 1. Atomic Tasks
Each task should be:
- Completable in <30 minutes
- Independently testable
- Clearly defined

### 2. Phase Breaks
After each phase completion:
- Summarize accomplishments
- Ask if user wants to continue or pause
- Save state to memory

### 3. Save Frequently
Update memory after every completed task to enable seamless resumption.

### 4. Clear Communication
Always show:
- Current progress (X/Y tasks complete)
- Current task being executed
- Next task preview

### 5. Quality Integration
Always run `typescript-react-reviewer` before committing to catch:
- Critical issues
- Performance concerns
- Testing gaps

### 6. Git Hygiene
- Atomic commits with clear messages
- JIRA reference in every commit
- Branch naming convention strictly followed

## Complete Example

```bash
# 1. Start workflow
User: /start-jira-task

Claude: What is the JIRA ID?
User: TPCTS-807

Claude: Is this a feature, bugfix, or hotfix?
User: feature

Claude:
✅ JIRA: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
✅ Branch: feature/TPCTS-807
✅ Memory: .claude/memory/jira-tasks/TPCTS-807.json

Analyzing task scope...

[Analysis output]

📋 Created plan with 15 tasks across 5 phases

Phase 1: Setup & Analysis (3 tasks)
Phase 2: Implementation (6 tasks)
Phase 3: Testing (3 tasks)
Phase 4: Code Review & Quality (2 tasks)
Phase 5: Finalization (1 task)

Ready to execute Phase 1?
User: yes

# 2. Execution begins
▶ Task 1/15: Review JIRA requirements
[Reads JIRA, summarizes requirements]
✅ Complete (1/15 - 6%)

▶ Task 2/15: Identify affected files
[Analyzes codebase, identifies files]
✅ Complete (2/15 - 13%)

▶ Task 3/15: Check test coverage
[Checks for existing tests]
✅ Complete (3/15 - 20%)

🎉 Phase 1 Complete: Setup & Analysis

Continue to Phase 2? (yes/no)
User: yes

# 3. Implementation phase
▶ Task 4/15: Create component structure
[Creates files, writes basic structure]
✅ Complete (4/15 - 26%)

...

# 4. Testing phase
▶ Task 10/15: Write unit tests
[Creates test file, writes tests]
✅ Complete (10/15 - 66%)

...

# 5. Code review phase
▶ Task 12/15: Run typescript-react-reviewer
[Invokes skill, shows results with fixes]
✅ Complete (12/15 - 80%)

▶ Task 13/15: Address critical issues
[Applies fixes]
✅ Complete (13/15 - 86%)

...

# 6. Finalization
▶ Task 15/15: Commit and create PR
[Commits with JIRA reference]
✅ Complete (15/15 - 100%)

🎉 Task TPCTS-807 Complete!

📊 Summary:
- 15/15 tasks completed
- 2 commits made
- 1 code review performed
- 0 critical issues remaining

Next steps:
1. Push branch: git push -u origin feature/TPCTS-807
2. Create PR in JIRA or GitHub
3. Request team review

Archive this task? (yes/no)
```

## Troubleshooting

### Task Gets Stuck
If a task cannot be completed:

1. **Options presented**:
   - Skip task and continue
   - Pause workflow (save state)
   - Get help (ask clarifying questions)

2. **State preserved**:
   - Current progress saved
   - Can resume later
   - No work lost

### Unexpected Errors
All errors are logged to memory:

```json
{
  "errors": [
    {
      "taskId": 8,
      "timestamp": "2026-05-11T14:00:00Z",
      "error": "Test file creation failed",
      "resolution": "Manual intervention required"
    }
  ]
}
```

### Context Window Limits
For large tasks:
- Split into multiple JIRA tasks
- Use memory to maintain context
- Resume in new session if needed

## Related Documentation

- **Slash Command**: `.claude/commands/start-jira-task.md`
- **Planning Skill**: `.claude/skills/jira-task-planner/SKILL.md`
- **Code Review**: `.claude/skills/typescript-react-reviewer/SKILL.md`
- **Memory Structure**: `.claude/memory/jira-tasks/README.md`
