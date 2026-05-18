# Generic vs Project-Specific Separation Design

**Date**: 2026-05-13  
**Status**: Approved  
**Author**: Prakash

---

## Context

The workspace currently has all agents, skills, contexts, and docs mixed together in `.claude/` with no distinction between:
- **Generic/framework-level** content reusable across any codebase (localization, Redux Toolkit, TypeScript patterns)
- **Project-specific** content tied to a business idea or domain (JIRA/Merck workflows, health accessories business)

The goal is to separate these now (locally) so they can later be migrated cleanly:
- Generic → `~/.claude/` global path (marketplace-ready)
- Project-specific → private GitLab repo per business idea

---

## Chosen Approach: Option B — Keep `.claude/` as Generic, Add `projects/` Alongside

`.claude/` is cleaned up to contain only framework-level, reusable content. A new `projects/` directory holds all project/domain-specific content, one subfolder per business idea.

---

## Final Structure

```
app-claude-config/
├── .claude/                          ← GENERIC (future: ~/.claude/)
│   ├── skills/
│   │   ├── typescript-react-reviewer/
│   │   ├── frontend-design/
│   │   ├── frontend-patterns/
│   │   ├── tailwind-design-system/
│   │   ├── code-analysis/
│   │   ├── api-mock-setup/
│   │   ├── framework-detector/
│   │   └── development-plan/
│   ├── agents/
│   │   └── code-review-frontend/
│   ├── contexts/
│   │   ├── react-patterns.md
│   │   ├── typescript-best-practices.md
│   │   ├── accessibility-guidelines.md
│   │   ├── frontend-quality-standards.md
│   │   ├── frontend-architecture.md
│   │   ├── frontend-component-patterns.md
│   │   ├── frontend-state-management.md
│   │   ├── frontend-api-mock-strategy.md
│   │   ├── vite-react-conventions.md
│   │   └── nextjs-conventions.md
│   ├── workflows/
│   │   └── templates/
│   │       └── feature-development.md   ← generic, stays
│   ├── memory/                          ← generic namespaces only
│   │   ├── tasks/
│   │   ├── patterns/
│   │   ├── decisions/
│   │   ├── learnings/
│   │   ├── analyses/
│   │   ├── metrics/
│   │   ├── shared/
│   │   └── feedback/
│   └── hooks/
│
└── projects/                            ← PROJECT-SPECIFIC (future: GitLab per idea)
    ├── README.md
    ├── merck-workflow/                  ← JIRA/Merck tooling
    │   ├── skills/
    │   │   ├── jira-commit/
    │   │   ├── jira-task-planner/
    │   │   ├── start-jira-task/
    │   │   └── commit/
    │   ├── workflows/
    │   │   └── jira-task-development.md
    │   ├── memory/
    │   │   └── jira-tasks/
    │   └── docs/
    └── health-accessories/              ← business idea #1 (scaffold only)
        ├── skills/
        ├── agents/
        ├── contexts/
        ├── memory/
        └── docs/
```

---

## What Moves

| Item | From | To |
|------|------|----|
| `jira-commit` skill | `.claude/skills/` | `projects/merck-workflow/skills/` |
| `jira-task-planner` skill | `.claude/skills/` | `projects/merck-workflow/skills/` |
| `start-jira-task` skill | `.claude/skills/` | `projects/merck-workflow/skills/` |
| `commit` skill | `.claude/skills/` | `projects/merck-workflow/skills/` |
| `jira-task-development.md` workflow | `.claude/workflows/` | `projects/merck-workflow/workflows/` |
| `jira-tasks/` memory | `.claude/memory/` | `projects/merck-workflow/memory/` |

## What Stays (Generic)

All 8 remaining skills, all 10 context files, `code-review-frontend` agent, `feature-development.md` workflow.

---

## Future Migration Path

| Layer | Current | Future |
|-------|---------|--------|
| Generic | `.claude/` in this repo | `~/.claude/` global + marketplace |
| Project-specific | `projects/{idea}/` in this repo | Private GitLab repo per idea |

---

## README for `projects/`

Each subfolder under `projects/` follows this convention:
```
projects/{idea-name}/
├── skills/       ← skills specific to this domain
├── agents/       ← agents trained on this domain
├── contexts/     ← domain knowledge, personas, business rules
├── memory/       ← persistent state for this project
└── docs/         ← specs, decisions, notes
```
