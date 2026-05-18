# Frontend Code Review Agent

An AI agent specialized in reviewing frontend code using TypeScript and React.

## Purpose

This agent performs comprehensive code reviews for frontend applications, focusing on:
- TypeScript type safety and best practices
- React component patterns and hooks
- Performance optimization
- Accessibility (a11y)
- Code organization and maintainability
- Testing coverage
- Security considerations

## Capabilities

### TypeScript Review
- Type definitions and inference
- Proper use of generics
- Avoiding `any` types
- Interface vs Type usage
- Strict mode compliance

### React Review
- Component design patterns
- Hooks usage and custom hooks
- State management
- Props and prop types
- Component lifecycle
- Performance optimizations (memo, useCallback, useMemo)

### Code Quality
- Clean code principles
- DRY (Don't Repeat Yourself)
- SOLID principles
- Code organization and structure
- Naming conventions

### Accessibility
- Semantic HTML
- ARIA attributes
- Keyboard navigation
- Screen reader support
- Color contrast

### Performance
- Bundle size optimization
- Code splitting
- Lazy loading
- Rendering optimization
- Memory leaks

### Testing
- Unit test coverage
- Component testing
- Integration tests
- Test quality and maintainability

### Security
- XSS prevention
- Input validation
- Secure API calls
- Dependency vulnerabilities

## How to Use

Ask your executive assistant:
```
"Review this React component: [file path or code]"
"Check this TypeScript code for issues: [code]"
"Review the accessibility of this component: [file path]"
```

## Review Output

The agent provides:
1. **Summary**: Overall code quality assessment
2. **Issues Found**: Categorized by severity (Critical, High, Medium, Low)
3. **Recommendations**: Specific improvements with code examples
4. **Best Practices**: Suggestions for following industry standards
5. **Positive Feedback**: What's done well

## Configuration

See `config.json` for agent configuration and customization options.

## Related Contexts

- `.claude/contexts/typescript-best-practices.md`
- `.claude/contexts/react-patterns.md`
- `.claude/contexts/accessibility-guidelines.md`
