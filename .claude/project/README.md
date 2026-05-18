# project/ — Project-Specific Layer

This directory contains all **project-specific** agents, skills, contexts, memory, and workflows.

It is the counterpart to the generic layer in `.claude/` (skills/, contexts/, agents/, etc.).

---

## Two-Tier Structure

| Layer | Location | Scope | Future destination |
|-------|----------|-------|--------------------|
| **Generic** | `.claude/skills/`, `.claude/contexts/`, etc. | Any codebase — framework, patterns, tooling | `~/.claude/` global + marketplace |
| **Project-specific** | `.claude/project/` | One workspace or domain | Private GitLab repo |

---

## What Lives Here

```
.claude/project/
├── skills/       ← skills tied to this workspace/domain (e.g. JIRA workflow)
├── agents/       ← agents trained on domain-specific knowledge
├── contexts/     ← domain rules, business logic, personas
├── workflows/    ← domain-specific multi-step processes
├── memory/       ← persistent project state (e.g. jira-tasks/)
└── docs/         ← specs, decisions, domain research
```

**Rule:** If a skill, agent, or context only makes sense in the context of this specific workspace or business domain — it goes here, not in `.claude/skills/` or `.claude/contexts/`.

---

## Future Migration

When ready to move to a private GitLab repo:

```bash
cp -r .claude/project/ ~/path/to/project-claude/
cd ~/path/to/project-claude/
git init
git remote add origin git@gitlab-ce.merckgroup.com:your/repo.git
git push -u origin main
```
