---
name: code-analysis
description: Analyze code quality, complexity, and technical debt across the codebase
argument-hint: "<path-to-analyze>"
allowed-tools: Read Grep Glob Bash
version: 1.0.0
---

# Code Analysis Skill

Systematically analyze code quality, identify technical debt, and provide actionable recommendations.

## When to Use

Use this skill when you need to:
- Assess overall code quality in a project
- Identify technical debt and refactoring opportunities
- Analyze code complexity and maintainability
- Find patterns and anti-patterns
- Generate quality metrics reports

## Steps

1. **Scan codebase structure**
   ```bash
   find <path> -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \) | head -50
   ```

2. **Analyze file sizes** - Identify overly large files (>500 lines)
   ```bash
   find <path> -name "*.ts" -o -name "*.tsx" | xargs wc -l | sort -rn | head -20
   ```

3. **Search for anti-patterns**
   - `any` types in TypeScript
   - Console logs in production code
   - TODO/FIXME comments
   - Duplicate code patterns
   - Missing error handling

4. **Check test coverage**
   ```bash
   find <path> -name "*.test.ts" -o -name "*.spec.ts" | wc -l
   find <path> -name "*.ts" ! -name "*.test.ts" ! -name "*.spec.ts" | wc -l
   ```

5. **Assess complexity**
   - Count nested if/else statements
   - Identify long functions (>50 lines)
   - Find high cyclomatic complexity

6. **Generate findings** in the output format below

7. **Store analysis results**
   ```bash
   cat > .claude/memory/analyses/code-analysis-$(date +%Y%m%d).json <<EOF
   {
     "timestamp": "$(date -Iseconds)",
     "path": "<analyzed-path>",
     "findings": {...},
     "recommendations": [...]
   }
   EOF
   ```

## Output Format

```markdown
# Code Analysis Report

**Path**: <analyzed-path>
**Date**: <timestamp>
**Files Analyzed**: <count>

## Summary
<2-3 sentence overview of code quality>

## Metrics
- Total Files: <count>
- Total Lines: <count>
- Average File Size: <lines>
- Test Coverage: <percentage>
- Technical Debt Score: <score>/10

## Critical Issues 🔴
- <issue 1 with location>
- <issue 2 with location>

## High Priority 🟠
- <issue 1>
- <issue 2>

## Medium Priority 🟡
- <finding 1>
- <finding 2>

## Recommendations 💡
1. <actionable recommendation>
2. <actionable recommendation>

## Positive Findings ✅
- <what's done well>
- <good patterns found>

## Next Steps
1. <immediate action>
2. <short-term improvement>
3. <long-term strategy>
```

## Anti-Patterns to Detect

| Pattern | Search Command | Severity |
|---------|----------------|----------|
| `any` types | `grep -r ": any" <path>` | Critical |
| Console logs | `grep -r "console\." <path>` | High |
| Long files | `wc -l > 500` | Medium |
| TODOs | `grep -r "TODO\|FIXME" <path>` | Medium |
| No tests | Missing `*.test.ts` files | High |
| Hardcoded values | `grep -r "http://\|https://" <path>` | High |
| Commented code | Large comment blocks | Low |

## Complexity Heuristics

- **File Length**: >500 lines = refactor candidate
- **Function Length**: >50 lines = complex
- **Nesting Depth**: >3 levels = hard to maintain
- **Parameters**: >5 params = consider object
- **Imports**: >20 imports = high coupling

## Integration

This skill can be invoked by agents:
```
"Run code analysis skill on src/components/"
"Analyze technical debt in the authentication module"
```

Or manually via CLI:
```bash
# (when CLI is implemented)
claude-assistant skill run code-analysis ./src
```

## Related Skills

- `refactor-plan` - Create refactoring roadmap from findings
- `test-gap-analysis` - Identify missing test coverage
- `dependency-audit` - Analyze third-party dependencies

## Memory Storage

Analysis results are stored in:
- `.claude/memory/analyses/` - Historical analysis reports
- `.claude/memory/patterns/` - Detected code patterns
- `.claude/memory/metrics/` - Quality metrics over time
