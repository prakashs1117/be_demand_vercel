---
name: development-plan
description: Use when a JIRA frontend task is set up and ready for a development plan. Generates a frontend-specific 8-phase plan saved to .claude/memory/jira-tasks/{JIRA-ID}/plan.md. Run after api-mock-setup, before development begins.
argument-hint: "<jira-id>"
allowed-tools: Read Write
version: 2.0.0
---

# Development Plan

Generates a frontend-specific 8-phase development plan for a JIRA task. Reads task context (framework, state lib, mocks) and produces a `plan.md` with concrete, checkbox-tracked tasks per phase.

**Four quality standards are enforced at every relevant phase — not just testing:**

| Standard | Rule |
|----------|------|
| 🌍 Localization | No hardcoded visible strings. All text through i18n. |
| 🌗 Dark/Light theme | All components verified in both themes. No hardcoded colors. |
| 📱 Responsive | Mobile-first. Every component tested at 375px, 768px, 1280px. |
| 🎨 Design Guide | Follow token/spacing scale. No arbitrary values. Design guide wins when integrated. |

See `.claude/contexts/frontend-quality-standards.md` for the full rules and code examples.

---

## When to Use

- Automatically invoked by `start-jira-task` after `api-mock-setup`
- Can be run standalone: "Run development-plan for TPCTS-901"

---

## Steps

### 1. Read task context

Read `.claude/memory/jira-tasks/{JIRA-ID}/task.json`:
- `jiraId`, `jiraUrl`, `title`, `type`, `branch`
- `framework`, `stateLib`, `cssLib`

Read `.claude/memory/jira-tasks/{JIRA-ID}/package-context.json`:
- `detectedLibraries` — the exact API to use for i18n, styling, forms, state, icons, testing, etc.
- `scripts` — available npm scripts (used in Phase 6/7 for lint, test, type-check commands)

Read `.claude/memory/jira-tasks/{JIRA-ID}/api-mocks.json`:
- List of endpoint names (for Phase 5 tasks)

Read `.claude/memory/jira-tasks/{JIRA-ID}/progress.json`:
- Check which phases are already `"completed"`

**The `package-context.json` defines the law for this project.** Every code reference in the generated plan must use the API from `detectedLibraries`, not a generic assumption.

### 2. Ask for confirmation

```
Ready to generate the development plan for {JIRA-ID}? (yes/no)
```

Wait for developer confirmation. Do not generate until confirmed.

### 3. Generate plan.md

Write to `.claude/memory/jira-tasks/{JIRA-ID}/plan.md`.

Use the JIRA title/description to fill in **concrete tasks** per phase — not generic placeholders.

---

```markdown
# Development Plan — {JIRA-ID}

**Framework**: {framework} | **Branch**: {branch}
**JIRA**: {jiraUrl}
**State Lib**: {stateLib} | **CSS**: {cssLib}
**Generated**: {ISO date}

---

> ### Installed Libraries — Use These, Nothing Else
>
> These are read from `package-context.json`. Every line of code in this task must use the APIs listed here.
>
> | Category | Package | API to use |
> |----------|---------|-----------|
> | i18n | {i18n.package} | {i18n.apiStyle} |
> | Styling | {styling.package} | {styling.apiStyle} |
> | UI library | {uiLibrary.package or "custom Atomic Design"} | {uiLibrary.apiStyle} |
> | Icons | {icons.package} | {icons.apiStyle} |
> | State (server) | {stateServer.package} | {stateServer.apiStyle} |
> | State (client) | {stateClient.package} | {stateClient.apiStyle} |
> | Forms | {forms.package} | {forms.apiStyle} |
> | Validation | {validation.package} | {validation.apiStyle} |
> | HTTP | {http.package} | {http.apiStyle} |
> | Dates | {dates.package} | {dates.apiStyle} |
> | Testing | {testing.package} | {testing.apiStyle} |
> | Class names | {classNames.package} | {classNames.apiStyle} |
>
> **Scripts available**: `{scripts.dev}` · `{scripts.test}` · `{scripts.lint}` · `{scripts.typeCheck}`
>
> ⚠️ If you need a capability not covered above, **stop and ask** — do not pick a new library unilaterally.

---

> ### Quality Standards — Enforced at Every Phase
> These are non-negotiable. Do not mark any phase complete without verifying all four.
>
> | | Standard | Rule |
> |-|----------|------|
> | 🌍 | **Localization** | No hardcoded strings. All visible text via i18n (`t('key')`). |
> | 🌗 | **Dark/Light Theme** | No hardcoded colors. Use semantic tokens. Test both modes. |
> | 📱 | **Responsive** | Mobile-first. Test at 375px, 768px, 1280px before marking done. |
> | 🎨 | **Design Guide** | Follow token/spacing scale. No arbitrary values (`text-[14px]`). |
>
> See `.claude/contexts/frontend-quality-standards.md` for code examples and full rules.

---

## Phase 1: Setup & Analysis

- [ ] Review JIRA requirements and acceptance criteria
- [ ] Identify affected files and components
- [ ] Audit existing components for reuse (Atomic Design levels)
- [ ] Review related code patterns and conventions
- [ ] 🌍 Identify all visible strings that will need translation keys
- [ ] 🌗 Identify which theme tokens apply to this feature
- [ ] 📱 Sketch the mobile layout before starting implementation
- [ ] 🎨 Identify which design system components will be used vs created new

---

## Phase 2: API Mock Setup ✅

- [x] Mock data generated at mock-data/
- [x] Endpoint registry saved to api-mocks.json

---

## Phase 3: Component Architecture

- [ ] Map UI to Atomic Design levels (atoms / molecules / organisms / templates)
- [ ] List atoms needed: {list from JIRA context}
- [ ] List molecules needed: {list}
- [ ] List organisms needed: {list}
- [ ] Identify which components already exist vs need to be created
- [ ] Plan component file structure
- [ ] 🌍 Define translation key namespaces and key names for all new strings
- [ ] 📱 Define responsive layout breakpoints for each new component
- [ ] 🎨 Define which design system tokens (colors, spacing, radius) each component uses

---

## Phase 4: UI Implementation

- [ ] Build/update atoms first
- [ ] Compose atoms into molecules
- [ ] Build organisms using molecules
- [ ] Wire organisms into page template
- [ ] Connect to mock data (import from mock-data/ scenarios)
- [ ] Implement loading states (skeleton/shimmer)
- [ ] Implement empty states
- [ ] Implement error states
- [ ] 🌍 Use `t('key')` for every visible string — zero hardcoded text
- [ ] 🌍 Use `t('key')` for all ARIA labels, placeholders, and title attributes
- [ ] 🌗 Use semantic theme tokens only (`bg-background`, `text-foreground`, `border-border`)
- [ ] 🌗 No hardcoded hex colors, no raw `bg-white` / `text-black` classes
- [ ] 📱 Write all layout classes mobile-first (`flex-col md:flex-row`)
- [ ] 📱 Verify no horizontal scroll at 375px viewport width
- [ ] 🎨 Use design system spacing scale (p-2, p-4, p-6, p-8) — no arbitrary values
- [ ] 🎨 Use components from `src/components/` — never re-implement existing atoms

---

## Phase 5: State Management ({stateLib})

- [ ] Define state shape for this feature
- [ ] Create {stateLib-specific file} (see frontend-state-management.md)
- [ ] Wire services → {stateLib} → components
- [ ] Test state transitions: loading → success / loading → error / success → empty
- [ ] 🌍 Ensure error messages from state/services use i18n keys (not raw strings)

---

## Phase 6: Testing

- [ ] Unit tests for new atoms/molecules
- [ ] Integration tests for organisms with mock data
- [ ] Test all 4 mock scenarios per endpoint: success, empty, error, loading
- [ ] Hook tests if custom hooks added
- [ ] 🌍 Verify no string literals appear in component output (use i18n key checks)
- [ ] 🌍 Confirm all translation keys exist in locale files (no missing keys)
- [ ] 🌗 Visual test in **light mode** — check text contrast, borders, inputs, icons
- [ ] 🌗 Visual test in **dark mode** — check same elements, no invisible text or elements
- [ ] 📱 Visual test at **375px** (mobile) — no overflow, touch targets ≥ 44px
- [ ] 📱 Visual test at **768px** (tablet) — layout transitions correctly
- [ ] 📱 Visual test at **1280px** (desktop) — full layout correct
- [ ] 🎨 No arbitrary Tailwind values remain (`text-[14px]`, `mt-[22px]`, etc.)

---

## Phase 7: Code Review

- [ ] Run typescript-react-reviewer skill on all modified files
- [ ] Address critical issues
- [ ] Fix performance concerns
- [ ] Re-review after fixes
- [ ] 🌍 Scan all JSX for string literals — flag any that aren't using `t()`
- [ ] 🌗 Scan for hardcoded color classes (`bg-white`, `text-black`, `#hex` values)
- [ ] 📱 Scan for missing responsive classes on layout elements
- [ ] 🎨 Scan for arbitrary Tailwind values or inline style colors

---

## Phase 8: Finalize & Commit

- [ ] Verify all acceptance criteria met
- [ ] Remove any debug `console.log` statements
- [ ] 🌍 Confirm all translation keys are defined in every locale file
- [ ] 🌍 Confirm no hardcoded strings remain anywhere in new/modified files
- [ ] 🌗 Final dark/light theme check — visual pass in both modes
- [ ] 📱 Final responsive check — test at 375px, 768px, 1280px
- [ ] 🎨 Final design guide compliance check — all tokens correct, no arbitrary values
- [ ] Run /commit → jira-commit skill
```

---

### 4. Initialize progress.json

Update `.claude/memory/jira-tasks/{JIRA-ID}/progress.json` with all 8 phases:

```json
{
  "currentPhase": 1,
  "totalPhases": 8,
  "completedTasks": 0,
  "totalTasks": 0,
  "lastUpdated": "{ISO timestamp}",
  "phases": [
    { "id": 1, "name": "Setup & Analysis", "status": "pending" },
    { "id": 2, "name": "API Mock Setup", "status": "completed" },
    { "id": 3, "name": "Component Architecture", "status": "pending" },
    { "id": 4, "name": "UI Implementation", "status": "pending" },
    { "id": 5, "name": "State Management", "status": "pending" },
    { "id": 6, "name": "Testing", "status": "pending" },
    { "id": 7, "name": "Code Review", "status": "pending" },
    { "id": 8, "name": "Finalize & Commit", "status": "pending" }
  ]
}
```

Phase 2 is pre-marked `"completed"` if `api-mock-setup` already ran.

### 5. Output Summary

```
✅ Development Plan Generated

   Plan: .claude/memory/jira-tasks/{JIRA-ID}/plan.md
   Phases: 8 | Framework: {framework} | State lib: {stateLib}

   Phase 1: Setup & Analysis           [pending]
   Phase 2: API Mock Setup             [✅ completed]
   Phase 3: Component Architecture     [pending]
   Phase 4: UI Implementation          [pending]
   Phase 5: State Management           [pending]
   Phase 6: Testing                    [pending]
   Phase 7: Code Review                [pending]
   Phase 8: Finalize & Commit          [pending]

   ⚠️  Quality standards active at every phase:
   🌍 No hardcoded strings  🌗 Dark+light themes  📱 Responsive  🎨 Design guide

Start with Phase 1? (yes/no)
```

---

## Context Files Referenced

| File | Used for |
|------|---------|
| `.claude/contexts/frontend-quality-standards.md` | **Localization, dark/light theme, responsive, design guide rules** |
| `.claude/contexts/frontend-architecture.md` | Folder structure and naming |
| `.claude/contexts/frontend-component-patterns.md` | Atomic Design levels |
| `.claude/contexts/frontend-state-management.md` | State lib patterns |
| `.claude/contexts/vite-react-conventions.md` | Vite-specific rules |
| `.claude/contexts/nextjs-conventions.md` | Next.js-specific rules |
