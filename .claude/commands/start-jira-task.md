# Start JIRA Task

This guide explains how to initiate a JIRA-driven development workflow with automated branch creation, planning, and step-by-step execution tracking.

## How to Invoke

To start a JIRA task, simply ask Claude:

```
"Start a JIRA task"
"Help me with JIRA task TPCTS-807"
"I need to work on a JIRA feature"
```

Or explicitly invoke the skill:

```
"Use the jira-task-planner skill"
```

**Note**: The `/start-jira-task` slash command format is not supported in Claude Code. Use natural language instead.

## What Happens

Claude will automatically:

1. Prompt for JIRA ID (e.g., `TPCTS-807`)
2. Ask for task type (feature, bugfix, or hotfix)
3. Create appropriately named branch (`feature/TPCTS-807`)
4. Generate JIRA URL for reference
5. Invoke the jira-task-planner skill to create execution plan
6. Guide step-by-step development with checkbox tracking

## Example Flow

```
User: Start a JIRA task

Claude: What is the JIRA ID for this task?
User: TPCTS-807

Claude: Is this a feature, bugfix, or hotfix?
User: feature

Claude:
✅ JIRA URL: https://jira-nregprod.merckgroup.com/browse/TPCTS-807
✅ Creating branch: feature/TPCTS-807
✅ Memory initialized: .claude/memory/jira-tasks/TPCTS-807.json

[Planning phase begins with task breakdown]

📋 Created plan with 15 tasks across 5 phases

Phase 1: Setup & Analysis (3 tasks)
- [ ] Review JIRA requirements
- [ ] Identify affected files
- [ ] Check test coverage

[Execution begins task-by-task with checkboxes]
```

## Workflow Phases

1. **Setup & Analysis** - Review requirements, identify files, check tests
2. **Implementation** - Execute code changes with clear task breakdown
3. **Testing** - Unit tests, integration tests, manual testing
4. **Code Review & Quality** - Automated review with typescript-react-reviewer
5. **Finalization** - Commit with JIRA reference, create PR

## Integration Points

- **Skills**: jira-task-planner (primary), typescript-react-reviewer (Phase 4)
- **Memory**: `.claude/memory/jira-tasks/{JIRA-ID}.json`
- **Git**: Branch created with naming convention, commits include JIRA ID
- **Tracking**: TodoWrite for visual progress

## Key Features

- **Branch naming**: `feature/TPCTS-807`, `bugfix/TPCTS-807`, `hotfix/TPCTS-807`
- **JIRA URL**: Auto-constructed `https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}`
- **Visual tracking**: Checkbox progress with TodoWrite
- **Quality integration**: Automatic code review in Phase 4
- **Session persistence**: Resume across sessions with memory
- **Commit format**: Standardized with JIRA reference

## Resume Workflow

If a session ends, you can resume:

```
User: Resume JIRA task TPCTS-807

Claude:
📋 Resuming: TPCTS-807
📍 Progress: 8/15 tasks complete (53%)
📍 Current phase: Phase 2 - Implementation
📍 Next task: Implement data fetching logic

[Continues from where you left off]
```

## Documentation

- **Workflow Guide**: `.claude/project/workflows/jira-task-development.md`
- **Planning Skill**: `.claude/project/skills/jira-task-planner/SKILL.md`
- **Memory Structure**: `.claude/project/memory/jira-tasks/README.md`

## Notes

- Natural language invocation only (no slash commands in Claude Code)
- All commits include JIRA ID for traceability
- Progress tracked in memory and via TodoWrite
- Can pause/resume - state persists across sessions
