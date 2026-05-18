# Executive Assistance Workspace - Index

**Quick navigation to all documentation**

## 🚀 Getting Started

1. **QUICK-START.md** - Try it in 5 minutes
2. **HOW-TO-USE.md** - Detailed usage guide
3. **WORKSPACE-OVERVIEW.md** - System overview

## 📚 Core Documentation

- **CLAUDE.md** - Complete reference guide
- **ARCHITECTURE.md** - Deep architecture dive
- **IMPLEMENTATION-SUMMARY.md** - What was built

## 🏗️ Architecture

### Agents
- Location: `.claude/agents/`
- Example: `code-review-frontend/`
- Usage: "Use the [agent-name] agent to [task]"

### Skills
- Location: `.claude/skills/`
- Example: `code-analysis/`
- Usage: "Run the [skill-name] skill on [target]"

### Contexts
- Location: `.claude/contexts/`
- Files:
  - `typescript-best-practices.md`
  - `react-patterns.md`
  - `accessibility-guidelines.md`

### Memory
- Location: `.claude/memory/`
- Namespaces:
  - `tasks/` - Task execution context
  - `patterns/` - Successful patterns
  - `decisions/` - Decision records
  - `learnings/` - AI insights
  - `analyses/` - Code analyses
  - `metrics/` - Measurements
  - `shared/` - Agent communication
  - `feedback/` - User feedback
- Guide: `.claude/memory/README.md`

### Workflows
- Location: `.claude/workflows/templates/`
- Example: `feature-development.md`
- Usage: "Follow the [workflow-name] workflow"

### Hooks
- Location: `.claude/hooks/`
- File: `hooks.json`
- Phases: Setup, SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, Stop

### ADRs
- Location: `.claude/decisions/adrs/`
- Example: `0001-workspace-architecture.md`
- Format: Numbered markdown files

## 📖 Documentation Map

```
Root/
├── QUICK-START.md              ← START HERE
├── HOW-TO-USE.md               ← Usage guide
├── WORKSPACE-OVERVIEW.md       ← System overview
├── CLAUDE.md                   ← Complete reference
├── README.md                   ← Project intro
│
└── .claude/
    ├── INDEX.md                ← This file
    ├── ARCHITECTURE.md         ← Deep dive
    └── IMPLEMENTATION-SUMMARY.md ← What was built
```

## 🎯 Common Tasks

### I want to...

| Task | Command |
|------|---------|
| Review code | `"Use code-review-frontend agent to review [file]"` |
| Analyze quality | `"Run code-analysis skill on [path]"` |
| Search memory | `"Search memory for [pattern]"` |
| Follow workflow | `"Follow feature-development workflow for [feature]"` |
| Add new agent | See CLAUDE.md § Agent Architecture |
| Add new skill | See CLAUDE.md § Skills System |
| Create ADR | See CLAUDE.md § Architecture Decision Records |

## 🔍 Find Information

### How do I use agents?
→ HOW-TO-USE.md § How to Trigger Agents

### How do I use skills?
→ HOW-TO-USE.md § How to Trigger Skills

### What's the architecture?
→ ARCHITECTURE.md

### How do I add new components?
→ CLAUDE.md § Extensibility or ARCHITECTURE.md § Extensibility

### Where are results stored?
→ HOW-TO-USE.md § Where Results Are Stored

### What are the best practices?
→ CLAUDE.md § Best Practices

## 📊 Reference

### Available Agents
- `code-review-frontend` - TypeScript/React code reviews

### Available Skills
- `code-analysis` - Code quality analysis

### Available Contexts
- `typescript-best-practices.md`
- `react-patterns.md`
- `accessibility-guidelines.md`

### Available Workflows
- `feature-development.md` - 6-step dev process

## 🎓 Learning Path

1. **Day 1**: Read QUICK-START.md and try examples
2. **Day 2**: Read HOW-TO-USE.md in full
3. **Day 3**: Review CLAUDE.md for complete reference
4. **Day 4**: Read ARCHITECTURE.md to understand internals
5. **Week 2**: Create your own agent or skill

## 🔗 External References

- Ruflo (Claude Flow): `references/ruflo-main/`
- Claude-Mem: `references/claude-mem-main/`

---

**Last Updated**: 2025-05-05
**Version**: 1.0.0
