---
name: jira-commit
description: "Smart commit and push workflow for JIRA tasks. Shows pre-commit review with JIRA context, modified files, and commit message preview. Asks for approval before committing and pushing."
argument-hint: "<jira-id>"
allowed-tools: Read Write Bash AskUserQuestion
version: 1.0.0
---

# JIRA Commit

Smart commit and push workflow for JIRA tasks with pre-commit review and approval.

## When to Use

Invoke this skill when:
- Development work is complete and ready to commit
- Need to commit changes with JIRA context
- Want to review changes before committing
- Ready to push changes to remote branch

## Workflow

### 1. Load JIRA Context

**Read from memory**: `.claude/memory/jira-tasks/{JIRA-ID}.json`

Required fields:
- `jiraId`: JIRA ticket ID
- `jiraUrl`: Full URL to JIRA ticket
- `title`: Task title
- `description`: Task description
- `acceptanceCriteria`: Array of acceptance criteria
- `type`: feature, bugfix, or hotfix
- `branch`: Current branch name

**If memory file doesn't exist:**
- Show error: "No JIRA task found for {JIRA-ID}. Start task with /start-jira-task first."
- Exit skill

### 2. Check Git Status

**Run command**: `git status --porcelain`

**Parse output to identify**:
- Modified files (M)
- Added files (A)
- Deleted files (D)
- Renamed files (R)

**If no changes found:**
- Show message: "No changes to commit."
- Exit skill

**If there are untracked files:**
- Ask user: "Found untracked files. Add them? (yes/no)"
- If yes: Stage all changes with `git add .`
- If no: Only commit staged changes

### 3. Generate Commit Message

**Message format**:
```
{prefix}({JIRA-ID}): {summary}

{bullet points of changes}

JIRA: {jiraUrl}
```

**Prefix determination**:
- `feature` → `feat`
- `bugfix` → `fix`
- `hotfix` → `hotfix`

**Summary generation**:
- Use task title from memory
- Keep under 72 characters
- Make it concise and descriptive

**Bullet points**:
- Analyze modified files to infer changes
- Keep 3-5 bullet points
- Start each with action verb (Add, Update, Fix, Remove, Refactor)
- Be specific about what changed

**Example**:
```
feat(TPCTS-807): Implement user profile component

- Add UserProfile component with props validation
- Implement loading and error states
- Add unit tests with 95% coverage
- Add TypeScript types for user data

JIRA: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
```

### 4. Display Pre-Commit Review

**Show review screen with**:

```markdown
📋 Pre-Commit Review
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**JIRA**: {jiraId}
**Title**: {title}
**Description**: {description}

**Acceptance Criteria**:
{criteria list with checkboxes}

**Modified Files ({count})**:
{file list with status markers}

**Proposed Commit Message**:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{generated commit message}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**File status markers**:
- `M` - Modified
- `A` - Added
- `D` - Deleted
- `R` - Renamed

### 5. Request Approval

**Use AskUserQuestion**:
```
Question: "Approve commit and push to remote?"
Options:
  - Yes, commit and push
  - Edit commit message first
  - Cancel
```

**If "Edit commit message first"**:
- Ask for custom commit message
- Re-display review with new message
- Ask for approval again

**If "Cancel"**:
- Exit skill without committing
- Show: "Commit cancelled. Changes remain staged."

### 6. Update Memory (Pre-Commit)

**IMPORTANT**: Update memory BEFORE committing to avoid circular commits.

**Update memory file** `.claude/memory/jira-tasks/{JIRA-ID}.json`:

Write the full commit record (without SHA — it is unknown until after commit):
```json
{
  "status": "committed",
  "updatedAt": "{current-timestamp}",
  "commits": [
    {
      "sha": "pending",
      "message": "{commit-message}",
      "timestamp": "{current-timestamp}",
      "pushed": false,
      "branch": "{branch-name}"
    }
  ]
}
```

**Do NOT amend after this step.** The memory file is committed once and updated locally (not re-committed) after the SHA is known.

### 7. Commit Changes

**Stage all files including the pre-updated memory file**:
```bash
git add .
```

**Create commit**:
```bash
git commit -m "$(cat <<'EOF'
{generated commit message}
EOF
)"
```

**Capture commit SHA**:
```bash
git log -1 --format=%h
```

**If commit fails**:
- Show error message
- Provide troubleshooting steps
- Exit skill

**If commit succeeds**:
- Show: `✅ Committed: {sha}`
- Continue to update memory locally with actual SHA

### 8. Update Memory with Actual SHA (Local Only — No New Commit)

**Update the memory file in place** with the real SHA captured in Step 7.

Replace `"sha": "pending"` with the actual SHA:
```json
{
  "commits": [
    {
      "sha": "{actual-sha}",
      "message": "{commit-message}",
      "timestamp": "{timestamp}",
      "pushed": false,
      "branch": "{branch-name}"
    }
  ]
}
```

**Do NOT stage or commit this change.** The memory file is local tracking only — the SHA update does not need to be part of the committed history.

### 9. Push to Remote

**Run command**: `git push origin {branch}`

**Handle outcomes**:

**If push succeeds**:
```
✅ Pushed to origin/{branch}

Your changes are now on the remote branch.
Create a PR manually when ready (e.g., to release/dev).
```

**If push fails** (e.g., remote branch doesn't exist):
- Try: `git push -u origin {branch}`
- If still fails, show error and exit

**If push fails** (e.g., behind remote):
- Show: "Your branch is behind the remote. Pull first with `git pull`"
- Exit skill

### 10. Finalize Memory and Close All Tasks

After a successful push, update the memory file with final state, commit it, and close all task tracking:

**Update memory file** `.claude/memory/jira-tasks/{JIRA-ID}.json`:
- Set `pushed: true` on the latest commit record
- Set `status: "done"`
- Set `updatedAt` to current timestamp

**Stage and commit the final memory state**:
```bash
git add .claude/memory/jira-tasks/{JIRA-ID}.json
git commit -m "chore({JIRA-ID}): Close task — mark pushed and done"
git push origin {branch}
```

This ensures the working tree is clean after the workflow completes — no unstaged changes left behind.

**Close all TodoWrite tasks** associated with this JIRA task by marking them `completed`.

**Show completion message**:
```
✅ All done — working tree is clean.
Branch: {branch}
Create a PR/MR when ready.
```

## Error Handling

### No JIRA Memory Found
```
❌ Error: No JIRA task found for {JIRA-ID}

Please start the task first:
  "Start JIRA task {JIRA-ID}"
```

### No Changes to Commit
```
ℹ️  No changes to commit

Your working directory is clean.
```

### Commit Failed
```
❌ Commit failed: {error message}

Troubleshooting:
- Check if files are properly staged
- Ensure no merge conflicts exist
- Verify git user config is set
```

### Push Failed
```
❌ Push failed: {error message}

Common fixes:
- Pull latest changes: git pull
- Check remote branch exists
- Verify git credentials
```

## Best Practices

1. **Always review carefully** - The pre-commit review is your safety net
2. **Stage intentionally** - Only commit what's relevant to the JIRA task
3. **Keep commits atomic** - One JIRA task = one commit (ideally)
4. **Verify before push** - Once pushed, commits are visible to the team
5. **Create PR soon after** - Don't let committed work sit unpublished

## Example Usage

### Quick Command (Recommended)
```
Developer: /commit

Claude: [Auto-detects JIRA ID from branch]
[Shows pre-commit review...]
```

### Natural Language
```
Developer: Commit my changes for TPCTS-807

Claude: [Invokes jira-commit skill]

📋 Pre-Commit Review
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

JIRA: TPCTS-807
Title: Implement user profile component
Description: Create reusable UserProfile component...

Acceptance Criteria:
  ✓ Display user name and avatar
  ✓ Show loading state while fetching
  ✓ Handle error states gracefully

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

Approve commit and push to remote?

Developer: Yes, commit and push

Claude:
✅ Committed: abc123f
✅ Pushed to origin/feature/TPCTS-807

Your changes are now on the remote branch.
Create a PR manually when ready (e.g., to release/dev).
```

### With Untracked Files
```
Developer: Commit changes for TPCTS-808

Claude: Found untracked files:
  ?? src/utils/helpers.ts
  ?? src/utils/constants.ts

Add them to commit? (yes/no)

Developer: yes

Claude: [Stages all files and continues with review]
```

### Custom Commit Message
```
Developer: Commit TPCTS-809

Claude: [Shows pre-commit review]

Approve commit and push to remote?

Developer: Edit commit message first

Claude: Enter custom commit message:

Developer: fix(TPCTS-809): Critical bugfix for authentication

- Fixed session timeout handling
- Added retry logic for expired tokens

JIRA: https://jira-nregprod.merckgroup.com/browse/TPCTS-809

Claude: [Shows updated review]

Approve commit and push to remote?

Developer: Yes, commit and push

Claude: ✅ Committed and pushed successfully
```

## Integration with JIRA Workflow

This skill is automatically invoked in **Phase 5: Finalization** of the `jira-task-planner` workflow:

```markdown
Phase 5: Finalization (1 task)
- [ ] Commit and push changes (invoke jira-commit skill)
```

Can also be invoked manually anytime during development:

**Recommended**:
```
/commit                             # Auto-detects JIRA ID from branch
```

**Alternatives**:
```
"Commit my changes for TPCTS-807"  # Natural language
"Use jira-commit skill"             # Explicit skill invocation
```
