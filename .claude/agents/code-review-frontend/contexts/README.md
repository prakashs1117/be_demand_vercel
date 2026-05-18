# Agent Contexts

This directory contains references to contexts used by the Frontend Code Review Agent.

## Linked Contexts

The agent uses these contexts from `.claude/contexts/`:

### TypeScript Best Practices
**Location**: `.claude/contexts/typescript-best-practices.md`
**Purpose**: Guidelines for writing clean, type-safe TypeScript code
**Topics**:
- Type definitions and inference
- Generics usage
- Utility types
- Strict mode best practices
- Common pitfalls to avoid

### React Patterns
**Location**: `.claude/contexts/react-patterns.md`
**Purpose**: Modern React development patterns and best practices
**Topics**:
- Component design patterns
- Hooks best practices
- State management
- Performance optimization
- Component composition

### Accessibility Guidelines
**Location**: `.claude/contexts/accessibility-guidelines.md`
**Purpose**: Web accessibility standards and implementation
**Topics**:
- WCAG 2.1 compliance
- ARIA attributes
- Keyboard navigation
- Screen reader support
- Semantic HTML

## Creating Contexts

If these context files don't exist yet, ask your executive assistant:
```
"Create a context for TypeScript best practices"
"Create a context for React patterns"
"Create a context for accessibility guidelines"
```

## Usage

The agent automatically references these contexts when performing code reviews to ensure recommendations align with established best practices.
