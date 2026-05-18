# Memory System

Persistent memory storage for the Executive Assistance Workspace using namespaces for organization.

## Structure

```
.claude/memory/
├── tasks/           # Task-related memory
├── patterns/        # Successful code/workflow patterns
├── decisions/       # Decision records and context
├── learnings/       # AI learnings from sessions
├── analyses/        # Code analysis results
├── metrics/         # Performance and quality metrics
├── shared/          # Shared context across agents
└── feedback/        # User feedback and corrections
```

## Namespaces

### tasks/
Store task execution context, dependencies, and outcomes.

**Format:**
```json
{
  "taskId": "unique-id",
  "description": "Task description",
  "agent": "agent-name",
  "timestamp": "2025-05-05T12:00:00Z",
  "status": "completed|failed|in-progress",
  "context": {...},
  "learnings": [...]
}
```

### patterns/
Successful patterns discovered during execution.

**Format:**
```json
{
  "patternId": "pattern-name",
  "type": "code|workflow|architectural",
  "description": "What this pattern does",
  "context": "When to use this pattern",
  "example": "Code or workflow example",
  "successRate": 0.95,
  "timesUsed": 42
}
```

### decisions/
Architecture and design decisions with rationale.

**Format:**
```markdown
# Decision: [Title]

**Date**: YYYY-MM-DD
**Status**: Accepted|Proposed|Deprecated
**Context**: What led to this decision
**Decision**: What was decided
**Consequences**: Expected outcomes and trade-offs
**Alternatives**: Other options considered
```

### learnings/
AI-generated insights from session outcomes.

**Format:**
```json
{
  "sessionId": "session-id",
  "timestamp": "2025-05-05T12:00:00Z",
  "agent": "agent-name",
  "task": "task-description",
  "outcome": "success|failure",
  "insights": [
    "What worked well",
    "What could be improved",
    "New patterns discovered"
  ],
  "applyToFuture": true
}
```

### analyses/
Code quality and technical debt analyses.

**Format:**
```json
{
  "analysisId": "unique-id",
  "path": "analyzed-path",
  "timestamp": "2025-05-05T12:00:00Z",
  "metrics": {
    "totalFiles": 123,
    "totalLines": 45678,
    "testCoverage": 0.85,
    "technicalDebtScore": 7.2
  },
  "findings": [...]
}
```

### metrics/
Quantitative measurements over time.

**Format:**
```json
{
  "timestamp": "2025-05-05T12:00:00Z",
  "category": "performance|quality|productivity",
  "metrics": {
    "metric1": value,
    "metric2": value
  },
  "trend": "improving|declining|stable"
}
```

### shared/
Context shared between multiple agents.

**Format:**
```json
{
  "contextId": "unique-id",
  "sharedBy": "agent-name",
  "sharedWith": ["agent-1", "agent-2"],
  "content": {...},
  "expiresAt": "2025-05-06T12:00:00Z"
}
```

### feedback/
User feedback on agent/skill performance.

**Format:**
```json
{
  "feedbackId": "unique-id",
  "timestamp": "2025-05-05T12:00:00Z",
  "agent": "agent-name",
  "rating": 1-5,
  "comment": "User feedback text",
  "actionTaken": "How we responded"
}
```

## Operations

### Store Memory

```bash
# Store as JSON
cat > .claude/memory/patterns/auth-pattern.json <<EOF
{
  "patternId": "oauth2-flow",
  "type": "code",
  "description": "OAuth2 authentication flow",
  ...
}
EOF

# Store as Markdown
cat > .claude/memory/decisions/001-use-react.md <<EOF
# Decision: Use React for Frontend
...
EOF
```

### Search Memory

```bash
# Search by keyword
grep -r "authentication" .claude/memory/

# Search specific namespace
grep -r "oauth" .claude/memory/patterns/

# Find recent entries
find .claude/memory/ -name "*.json" -mtime -7
```

### Retrieve Memory

```bash
# Read specific memory
cat .claude/memory/patterns/auth-pattern.json

# List all in namespace
ls -lt .claude/memory/tasks/
```

## Best Practices

1. **Use descriptive IDs**: `task-20250505-auth-implementation`
2. **Include timestamps**: ISO 8601 format
3. **Add context**: Why, not just what
4. **Link related memories**: Reference IDs
5. **Clean old data**: Archive after 90 days
6. **Index frequently**: Create index files for fast lookup

## Privacy

- **Never store** sensitive data (passwords, API keys, PII)
- **Use tags** for privacy control: `<private>content</private>`
- **Sanitize** before storage
- **Encrypt** if needed (implement per-project)

## Integration with Agents

Agents automatically:
- Store task outcomes in `tasks/`
- Save successful patterns in `patterns/`
- Record learnings in `learnings/`
- Share context via `shared/`

## Future Enhancements

- Vector embeddings for semantic search
- Automatic memory consolidation
- Pattern recognition and recommendations
- Memory expiration and archival
- Cross-project memory sharing
