# Frontend Developer Workflow System — Design Spec

**Date**: 2026-05-13
**Status**: Implemented
**Author**: Brainstorming session with prakash

---

## What This Is

A unified JIRA-driven frontend development workflow that works for both **React/Vite** and **Next.js** projects. The developer runs one command and the system:

1. Creates the git branch
2. Auto-detects the framework from `package.json`
3. Sets up API mock data files (so UI development can start without the real BE)
4. Generates an 8-phase development plan tailored to the JIRA task

---

## How to Use It

### Starting a task

```
/start-jira-task
```

Claude asks: JIRA ID → task type (feature/bugfix/hotfix) → then runs everything automatically.

### Resuming a task

```
/start-jira-task
```

Same command. If memory already exists for that JIRA ID, Claude detects it and offers to resume from the last checkpoint.

### Committing at the end

```
/commit
```

Runs `jira-commit` skill — shows pre-commit review, asks for approval, commits and pushes with JIRA reference.

---

## Architecture (Approach B — Orchestrator + Sub-skills)

```
/start-jira-task  (orchestrator)
     │
     ├── 1. Collect JIRA ID + task type → create branch → init memory folder
     │
     ├── 2. framework-detector
     │       Reads package.json
     │       Detects: vite-react | nextjs
     │                zustand | redux-toolkit | tanstack-query | hybrid | none
     │                tailwind | styled-components | css-modules | none
     │       Saves to: .claude/memory/jira-tasks/{JIRA-ID}/task.json
     │
     ├── 3. api-mock-setup
     │       Asks: "Is BE API available? (yes/no)"
     │       YES → collects API URL, Swagger link (ref only), sample response JSON per endpoint
     │       NO  → collects endpoint names only
     │       Generates: mock-data/{endpoint}/ with 4 scenario files
     │       Saves: mock-data/README.md + api-mocks.json
     │
     ├── 4. development-plan
     │       Reads: task.json + api-mocks.json
     │       Asks: "Ready to generate the plan?"
     │       Generates: .claude/memory/jira-tasks/{JIRA-ID}/plan.md
     │       8 phases, AI-filled tasks from JIRA context
     │
     └── 5. Developer works through plan.md
              └── /commit  →  jira-commit skill (Phase 8)
```

---

## Mock Data Structure

Lives at **project root** (`mock-data/`), not inside `src/`.

```
mock-data/
├── README.md                    # auto-generated endpoint registry + usage guide
└── {endpoint-name}/
    ├── success.json             # happy path — full realistic data
    ├── empty.json               # no data — empty arrays, null values
    ├── error.json               # error state with code + message
    └── loading.json             # loading stub for skeleton/shimmer UI
```

**Standard JSON envelope** (same shape across all endpoints):

```json
// success.json
{ "status": "success", "data": { ...realistic payload... }, "meta": { "total": 42 } }

// empty.json
{ "status": "success", "data": [], "meta": { "total": 0 }, "_mockNote": "Empty state" }

// error.json
{ "status": "error", "error": { "code": "NOT_FOUND", "message": "..." }, "_mockNote": "Test error UI" }

// loading.json
{ "status": "loading", "data": null, "_mockNote": "Skeleton/shimmer state" }
```

Switch scenarios during development via direct import or env flag — see `.claude/contexts/frontend-api-mock-strategy.md`.

---

## Development Plan Phases

Generated per JIRA task at `.claude/memory/jira-tasks/{JIRA-ID}/plan.md`:

| # | Phase | Key activities |
|---|-------|---------------|
| 1 | Setup & Analysis | Review JIRA, identify files, audit existing components |
| 2 | API Mock Setup | Auto-marked ✅ after `api-mock-setup` runs |
| 3 | Component Architecture | Map UI to Atomic Design levels (atoms/molecules/organisms/templates) |
| 4 | UI Implementation | Build atoms → molecules → organisms → connect to mocks |
| 5 | State Management | Wire services → detected state lib → components |
| 6 | Testing | Unit, integration, all 4 mock scenarios per endpoint |
| 7 | Code Review | `typescript-react-reviewer` skill |
| 8 | Finalize & Commit | `jira-commit` skill |

---

## Frontend Architecture Rules

See `.claude/contexts/frontend-architecture.md` for the full reference. Summary:

```
src/
├── components/
│   ├── atoms/          # Button, Input, Label, Icon, Badge
│   ├── molecules/      # FormField, SearchBar, Card, Modal
│   ├── organisms/      # Header, Sidebar, DataTable, Form
│   └── templates/      # PageLayout, DashboardLayout, AuthLayout
├── pages/              # Vite: route components  |  Next.js: use app/ instead
├── hooks/              # useCamelCase.ts — one hook per file
├── services/           # camelCaseService.ts — one file per domain
├── store/              # state lib-specific structure
├── types/              # PascalCase.types.ts
├── utils/              # camelCase.ts — pure helpers
└── assets/             # images, fonts, icons
```

**Component pattern**: Atomic Design — atoms → molecules → organisms → templates. See `.claude/contexts/frontend-component-patterns.md`.

**State management**: Auto-detected from `package.json`. Patterns per lib in `.claude/contexts/frontend-state-management.md`.

**These rules are flexible** — context files are living documents. Update them anytime as the project evolves.

---

## Memory Per JIRA Task

```
.claude/memory/jira-tasks/{JIRA-ID}/
├── task.json        # JIRA metadata + detected framework, stateLib, cssLib
├── plan.md          # 8-phase development plan with checkboxes
├── api-mocks.json   # endpoint registry
└── progress.json    # current phase + task completion state
```

Full field reference: `.claude/memory/jira-tasks/README.md`.

---

## Files Delivered

### Skills (`.claude/skills/`)

| Skill | Status | Purpose |
|-------|--------|---------|
| `start-jira-task` | Updated (v2) | Orchestrator — full setup pipeline + resume |
| `framework-detector` | New | Detects framework, state lib, CSS lib from package.json |
| `api-mock-setup` | New | Generates mock-data/ with 4 scenarios per endpoint |
| `development-plan` | New | Generates 8-phase plan.md per JIRA task |
| `jira-commit` | Unchanged | Pre-commit review → commit → push |

### Context Files (`.claude/contexts/`)

| File | Status | Contents |
|------|--------|----------|
| `frontend-architecture.md` | New | Folder structure + naming conventions |
| `frontend-component-patterns.md` | New | Atomic Design rules |
| `frontend-state-management.md` | New | Zustand, RTK, TanStack Query, hybrid patterns |
| `frontend-api-mock-strategy.md` | New | mock-data/ conventions + env flag usage |
| `vite-react-conventions.md` | New | Entry, routing, env vars, proxy, aliases |
| `nextjs-conventions.md` | New | App Router, server/client components, API routes |

---

## Verification Checklist

- [ ] `/start-jira-task` creates branch + memory folder for a new JIRA ID
- [ ] `framework-detector` writes correct `framework`, `stateLib`, `cssLib` to `task.json`
- [ ] `api-mock-setup` YES flow creates `mock-data/{endpoint}/` with 4 files + `README.md`
- [ ] `api-mock-setup` NO flow creates placeholder mocks with `_mockNote` markers
- [ ] `development-plan` writes `plan.md` with 8 phases + JIRA context filled in
- [ ] Resume flow: running same JIRA ID again detects memory and offers to continue
- [ ] All 6 context files exist in `.claude/contexts/` and are readable
- [ ] `/commit` invokes `jira-commit` at Phase 8 with JIRA reference in commit message
