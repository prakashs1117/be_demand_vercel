# Skills (Generic Layer)

Reusable capabilities invoked by Claude across agents, workflows, and projects. Each skill is a focused, self-contained SKILL.md file.

> **Generic only.** Only framework-level, reusable skills live here (TypeScript, React, Tailwind, code analysis, etc.).
> Project-specific skills (JIRA, Merck workflows, business-domain skills) live in `projects/{name}/skills/`.

---

## Quick Start — Starting a Frontend JIRA Task

> JIRA workflow skills live in `.claude/project/skills/`.
> See `.claude/project/` for `jira-commit`, `jira-task-planner`, and `start-jira-task`.

The generic skills below support any frontend project (not just JIRA tasks):

---

## Non-Negotiable Quality Standards

These four rules are enforced at **every phase** of development — not just testing. They are baked into the development plan and code review skill automatically.

| | Standard | Rule |
|-|----------|------|
| 🌍 | **Localization** | No hardcoded visible strings. Every label, message, placeholder, and ARIA attribute goes through `t('key')`. |
| 🌗 | **Dark/Light Theme** | No hardcoded colors. Use semantic Tailwind tokens (`bg-background`, `text-foreground`). Test both modes. |
| 📱 | **Responsive** | Mobile-first always. Test at 375px, 768px, 1280px before marking any phase done. |
| 🎨 | **Design Guide** | Follow token/spacing scale. No arbitrary Tailwind values (`text-[14px]`). Design guide wins when integrated. |

Full rules, code examples, and enforcement checklist: `.claude/contexts/frontend-quality-standards.md`

---

## Code Quality Skills

| Skill | Invoke | What it does |
|-------|--------|--------------|
| `typescript-react-reviewer` | "Review my changes" | Deep code review for TypeScript + React 19: anti-patterns, performance, test coverage |
| `code-analysis` | "Analyze the codebase" | Code quality, complexity, technical debt across the project |

---

## Frontend Design Skills

| Skill | Invoke | What it does |
|-------|--------|--------------|
| `frontend-design` | "Build a [component/page]" | Generates production-grade React/HTML/CSS UI |
| `frontend-patterns` | "Check patterns" | Validates React, Next.js, state management, and UI patterns |
| `tailwind-design-system` | "Build a design system" | Scalable Tailwind v4 component library with design tokens |

---

## Context Files (Referenced by Skills)

Frontend rules and conventions live in `.claude/contexts/` — loaded automatically based on detected framework.

| File | Contents |
|------|----------|
| `frontend-quality-standards.md` | **🌍🌗📱🎨 Non-negotiable rules** — i18n, dark/light theme, responsive, design guide |
| `frontend-architecture.md` | Folder structure (`src/components/atoms/...`), naming conventions |
| `frontend-component-patterns.md` | Atomic Design rules with examples (atoms/molecules/organisms/templates) |
| `frontend-state-management.md` | Zustand, Redux Toolkit, TanStack Query, hybrid patterns |
| `frontend-api-mock-strategy.md` | `mock-data/` conventions, env flag switching, realistic data tips |
| `vite-react-conventions.md` | Entry points, routing, env vars, path aliases, proxy config |
| `nextjs-conventions.md` | App Router, server vs client components, API routes, env vars |
| `typescript-best-practices.md` | Type safety, no `any`, generics, strict mode |
| `react-patterns.md` | Hooks, composition, error boundaries, state patterns |
| `accessibility-guidelines.md` | WCAG 2.1, semantic HTML, ARIA, keyboard navigation |

> These are **living documents** — update them as your rules evolve. They are not rigid constraints.

---

## Skill File Format

Each skill is a `SKILL.md` file with YAML frontmatter:

```markdown
---
name: skill-name
description: Use when [triggering conditions]
argument-hint: "<required> [optional]"
allowed-tools: Read Write Bash
version: 1.0.0
---

# Skill Title
...
```

To add a new skill: create `.claude/skills/{skill-name}/SKILL.md`.

---

## Task Memory

JIRA task memory lives at `.claude/project/memory/jira-tasks/{JIRA-ID}/`.

See `.claude/project/memory/jira-tasks/README.md` for full field reference.
