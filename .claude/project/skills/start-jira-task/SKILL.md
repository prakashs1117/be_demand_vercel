---
name: start-jira-task
description: Use when starting a new JIRA frontend task or resuming an existing one. Orchestrates the full frontend setup sequence: branch creation, framework detection, API mock setup, and development plan generation.
argument-hint: "<jira-id> [task-type]"
allowed-tools: Read Write Bash
version: 2.0.0
---

# Start JIRA Task

**Orchestrator skill** for frontend JIRA tasks. Runs these skills in sequence automatically:

```
branch creation
    → framework-detector   (reads package.json — detects React/Vite vs Next.js)
    → api-mock-setup       (creates mock-data/{endpoint}/ at project root)
    → development-plan     (generates 8-phase plan.md — prompted before writing)
```

Supports **resume** when a task already has memory — picks up from the last completed phase.

---

## How to Invoke

```
/start-jira-task
"Start JIRA task TPCTS-901"
"Resume JIRA task TPCTS-901"
```

---

## Workflow

### Step 1: Collect Task Info

Ask the developer:
1. **JIRA ID** — e.g., `TPCTS-901`
2. **Task type** — `feature`, `bugfix`, or `hotfix`

Constructs:
- JIRA URL: `https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}`
- Branch: `{type}/{JIRA-ID}`

---

### Step 2: Check for Existing Task Memory

Check if `.claude/memory/jira-tasks/{JIRA-ID}/` already exists.

**Folder exists → Resume flow:**
```
📋 Found existing task: TPCTS-901
   Branch   : feature/TPCTS-901
   Phase    : 3/8 — Component Architecture
   Progress : 7/24 tasks complete
   Updated  : 2026-05-13T14:30:00Z

Resume from Phase 3? (yes/no)
```
- **Yes** → Load `plan.md`, display current phase, continue from checkpoint
- **No** → Ask: "Start fresh? This will reset the plan and mocks." → confirm before clearing

**Folder missing → New task flow** → continue to Step 3.

---

### Step 3: Create Branch

```bash
git checkout -b {type}/{JIRA-ID}
# If branch already exists:
git checkout {type}/{JIRA-ID}
```

---

### Step 4: Initialize Memory

Create `.claude/memory/jira-tasks/{JIRA-ID}/` with three files:

**`task.json`** — master context, updated by each sub-skill:
```json
{
  "jiraId": "{JIRA-ID}",
  "jiraUrl": "https://jira-nregprod.merckgroup.com/browse/{JIRA-ID}",
  "title": "",
  "type": "feature | bugfix | hotfix",
  "branch": "{type}/{JIRA-ID}",
  "status": "in_progress",
  "framework": null,
  "stateLib": null,
  "cssLib": null,
  "apiAvailable": null,
  "swaggerUrl": null,
  "apiBaseUrl": null,
  "createdAt": "{ISO timestamp}",
  "updatedAt": "{ISO timestamp}"
}
```

**`package-context.json`** — populated by `framework-detector`:
```json
{ "packageManager": null, "framework": null, "detectedLibraries": {}, "scripts": {}, "missingCritical": [] }
```

**`api-mocks.json`** — populated by `api-mock-setup`:
```json
{ "apiAvailable": null, "endpoints": [] }
```

**`progress.json`** — phase tracker, updated as work completes:
```json
{
  "currentPhase": 1,
  "totalPhases": 8,
  "completedTasks": 0,
  "totalTasks": 0,
  "lastUpdated": "{ISO timestamp}",
  "phases": [
    { "id": 1, "name": "Setup & Analysis", "status": "pending" },
    { "id": 2, "name": "API Mock Setup", "status": "pending" },
    { "id": 3, "name": "Component Architecture", "status": "pending" },
    { "id": 4, "name": "UI Implementation", "status": "pending" },
    { "id": 5, "name": "State Management", "status": "pending" },
    { "id": 6, "name": "Testing", "status": "pending" },
    { "id": 7, "name": "Code Review", "status": "pending" },
    { "id": 8, "name": "Finalize & Commit", "status": "pending" }
  ]
}
```

Display:
```
✅ Task initialized
   JIRA  : https://jira-nregprod.merckgroup.com/browse/TPCTS-901
   Branch: feature/TPCTS-901
   Memory: .claude/memory/jira-tasks/TPCTS-901/
```

---

### Step 5: Invoke `framework-detector`

Reads `package.json` → detects framework + state lib + CSS lib → writes to `task.json`.

See `.claude/skills/framework-detector/SKILL.md` for detection logic.

---

### Step 6: Invoke `api-mock-setup`

Asks "Is BE API available?" → generates `mock-data/{endpoint}/` at project root → writes registry to `api-mocks.json`.

See `.claude/skills/api-mock-setup/SKILL.md` for YES/NO flow details.

---

### Step 7: Invoke `development-plan`

Reads `task.json` + `api-mocks.json` → asks "Ready to generate the plan?" → writes `plan.md` → updates `progress.json`.

See `.claude/skills/development-plan/SKILL.md` for plan structure.

---

### Step 8: Ready to Develop

```
🚀 JIRA Task Ready: TPCTS-901

   JIRA     : https://jira-nregprod.merckgroup.com/browse/TPCTS-901
   Branch   : feature/TPCTS-901
   Framework: vite-react
   State lib: zustand
   CSS lib  : tailwind
   Mocks    : mock-data/ (3 endpoints)
   Plan     : .claude/memory/jira-tasks/TPCTS-901/plan.md

Start Phase 1: Setup & Analysis? (yes/no)
```

---

## Memory Structure

```
.claude/memory/jira-tasks/{JIRA-ID}/
├── task.json        # JIRA metadata + detected framework, stateLib, cssLib
├── plan.md          # 8-phase development plan with checkboxes
├── api-mocks.json   # endpoint registry (name, path, method, mockPath)
└── progress.json    # current phase + task completion state
```

See `.claude/memory/jira-tasks/README.md` for full field reference.

---

## At End of Task (Phase 8)

When all phases are complete, invoke the `jira-commit` skill:

```
/commit
"Use jira-commit skill"
```

---

## Context Files Auto-Referenced

These are loaded by sub-skills based on detected framework:

| File | Used when |
|------|-----------|
| `.claude/contexts/frontend-architecture.md` | Always |
| `.claude/contexts/frontend-component-patterns.md` | Always |
| `.claude/contexts/frontend-state-management.md` | Always |
| `.claude/contexts/frontend-api-mock-strategy.md` | Always |
| `.claude/contexts/vite-react-conventions.md` | `framework = vite-react` |
| `.claude/contexts/nextjs-conventions.md` | `framework = nextjs` |
