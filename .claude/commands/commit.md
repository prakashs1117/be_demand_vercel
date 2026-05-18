# Commit JIRA Task Changes

Quick commit and push for JIRA task changes with pre-commit review and approval flow.

## Usage

```
/commit
```

## What This Command Does

This command provides a streamlined way to commit and push changes for the current JIRA task:

1. **Auto-detects JIRA ID** from current git branch
   - `feature/TPCTS-807` → `TPCTS-807`
   - `bugfix/BUG-123` → `BUG-123`
   - `hotfix/HOTFIX-456` → `HOTFIX-456`

2. **Loads JIRA context** from `.claude/memory/jira-tasks/{JIRA-ID}.json`
   - Task title and description
   - Acceptance criteria
   - Task type (feature/bugfix/hotfix)

3. **Analyzes changes**
   - Runs `git status` to identify modified files
   - Categorizes changes (M=Modified, A=Added, D=Deleted, R=Renamed)

4. **Generates commit message** following convention:
   ```
   feat(JIRA-ID): Brief description

   - Bullet point of changes
   - Bullet point of changes

   JIRA: https://jira-nregprod.merckgroup.com/browse/JIRA-ID
   ```

5. **Shows pre-commit review** with:
   - JIRA ID, title, description
   - Acceptance criteria checklist
   - List of modified files
   - Proposed commit message

6. **Requests approval**: "Approve commit and push? (yes/no)"

7. **On approval**:
   - Updates memory with commit metadata pre-commit (SHA placeholder "pending")
   - Stages all changes including memory file
   - Commits everything in one atomic commit
   - Extracts commit SHA and updates memory locally (no new commit)
   - Pushes to remote branch
   - Commits final memory state (pushed: true, status: done) — keeps working tree clean
   - Reminds developer to create PR manually

## Example Flow

```
User: /commit

Claude: [Detects branch: feature/TPCTS-807]
[Loads .claude/memory/jira-tasks/TPCTS-807.json]

📋 Pre-Commit Review
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

JIRA: TPCTS-807
Title: Implement user profile component
Description: Create reusable UserProfile component with loading/error states...

Acceptance Criteria:
  ✓ Display user name and avatar
  ✓ Show loading state while fetching
  ✓ Handle error states gracefully
  ✓ 90%+ test coverage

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

Approve commit and push? (yes/no)

User: yes

Claude:
✅ Committed: abc123f
✅ Pushed to origin/feature/TPCTS-807

Your changes are now on the remote branch.
Create a PR manually when ready (e.g., to release/dev).
```

## When to Use

- **After development is complete** - All coding and testing done
- **Mid-development checkpoints** - Want to commit incremental progress
- **Before pausing work** - Save work before context switch
- **Phase 5 of JIRA workflow** - Final commit before PR creation

## Error Handling

### No JIRA Branch Detected
```
❌ Not on a JIRA task branch

Current branch: main

Please switch to a JIRA task branch first:
  git checkout feature/TPCTS-807
```

### No Memory Found
```
❌ No JIRA task memory found for TPCTS-807

Initialize the task first:
  "Start JIRA task TPCTS-807"
```

### No Changes to Commit
```
ℹ️  No changes to commit

Your working directory is clean.
```

### Untracked Files
```
Found untracked files:
  ?? src/utils/helpers.ts
  ?? src/utils/constants.ts

Add them to commit? (yes/no)
```

## Commit Message Format

Auto-generated based on task type:

**Feature** (`feature/*` branch):
```
feat(JIRA-ID): Brief description
```

**Bugfix** (`bugfix/*` branch):
```
fix(JIRA-ID): Brief description
```

**Hotfix** (`hotfix/*` branch):
```
hotfix(JIRA-ID): Brief description
```

## Integration with JIRA Workflow

This command is the standalone equivalent of the `jira-commit` skill that runs in Phase 5 of `jira-task-planner`.

**Automatic** (Phase 5):
- Skill auto-invokes during finalization phase

**Manual** (anytime):
- Developer runs `/commit` when ready

Both use the same logic and provide the same pre-commit review experience.

## Related

- **Start Task**: `/start-jira-task` or "Start JIRA task {ID}"
- **Resume Task**: "Resume JIRA task {ID}"
- **Task Memory**: `.claude/memory/jira-tasks/{JIRA-ID}.json`
- **Workflow Guide**: `.claude/project/workflows/jira-task-development.md`

## Technical Details

**Branch Pattern Matching**:
- `feature/{JIRA-ID}` → type: feature
- `bugfix/{JIRA-ID}` → type: bugfix
- `hotfix/{JIRA-ID}` → type: hotfix

**Memory Update**:
```json
{
  "status": "committed",
  "commits": [
    {
      "sha": "abc123f",
      "message": "feat(TPCTS-807): ...",
      "timestamp": "2026-05-11T18:30:00Z",
      "pushed": true
    }
  ]
}
```

**Git Commands**:
```bash
git status --porcelain           # Check changes
# Update memory file pre-commit (sha: "pending")
git add .                        # Stage all including memory
git commit -m "$(cat <<'EOF'     # Single commit — no amend
...
EOF
)"
git log -1 --format=%h           # Capture actual SHA
# Update memory file locally with actual SHA (not staged/committed)
git push origin {branch}         # Push to remote
# Update memory locally with pushed: true (not staged/committed)
```

**Note**: The memory file is updated BEFORE committing (with `"sha": "pending"`), so it is included in the single commit. After the commit, the SHA and push status are updated locally in the memory file without any additional commits or amends — eliminating circular commit loops.
