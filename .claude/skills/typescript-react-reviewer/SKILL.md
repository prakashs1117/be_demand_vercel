---
name: typescript-react-reviewer
description: "Expert code reviewer for TypeScript + React 19 applications with automated fix suggestions, performance profiling, and testing coverage analysis. Use when reviewing React code, identifying anti-patterns, evaluating state management, or assessing code maintainability. Triggers: code review requests, PR reviews, React architecture evaluation, identifying code smells, TypeScript type safety checks, useEffect abuse detection, state management review, performance optimization, test coverage analysis."
---

# TypeScript + React 19 Code Review Expert

Expert code reviewer with deep knowledge of React 19's new features, TypeScript best practices, state management patterns, and common anti-patterns.

## Frontend Quality Standards — Always Check These First

Before any other review, read `package-context.json` to know what libraries are installed, then scan for violations.

### 📦 Package Compliance — Check First (Block Merge)

The project has a defined set of installed libraries. Using a different library for the same purpose is a violation.

```tsx
// ❌ BLOCK — using fetch() when axios is in package.json
const res = await fetch('/api/users')

// ✅ CORRECT — use the installed http client
import apiClient from '@/services/apiClient'
const res = await apiClient.get('/users')

// ❌ BLOCK — manual form state when react-hook-form is installed
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')

// ✅ CORRECT — use installed form library
const { register, handleSubmit } = useForm<LoginForm>()

// ❌ BLOCK — using t() when react-intl is the installed i18n lib
import { useTranslation } from 'react-i18next'  // not installed!

// ✅ CORRECT — use what's in package.json
import { useIntl } from 'react-intl'

// ❌ BLOCK — reimplementing a utility lodash already provides
const debounced = (fn: () => void, delay: number) => { /* manual */ }

// ✅ CORRECT — use installed utility
import { debounce } from 'lodash-es'
```

**How to check**: read `package-context.json` at `.claude/memory/jira-tasks/{JIRA-ID}/package-context.json`. Each `detectedLibraries` entry lists the correct import path and API.

Before any other review, scan for violations of the 4 non-negotiable frontend standards:

### 🌍 Localization — No Hardcoded Strings (Block Merge)

```tsx
// ❌ BLOCK — hardcoded visible string
<Button>Save</Button>
<p>No results found.</p>
<input placeholder="Search..." />
toast.error("An error occurred")

// ✅ CORRECT — always use t()
<Button>{t('common.save')}</Button>
<p>{t('search.noResults')}</p>
<input placeholder={t('search.placeholder')} />
toast.error(t('errors.generic'))
```

Scan every JSX file for: string literals in JSX, hardcoded `placeholder=`, `aria-label=`, `title=`, and string arguments to `toast()` / `throw new Error()`.

### 🌗 Dark/Light Theme — No Hardcoded Colors (Block Merge)

```tsx
// ❌ BLOCK — hardcoded color (breaks dark mode)
<div style={{ backgroundColor: '#fff', color: '#000' }}>
<div className="bg-white text-black text-gray-800">

// ✅ CORRECT — semantic theme tokens
<div className="bg-background text-foreground">
<div className="bg-card text-card-foreground border border-border">
```

Scan for: inline `style` with color/background, classes like `bg-white`, `bg-black`, `text-gray-*`, `text-black`, `text-white`, any hex values.

### 📱 Responsive — Mobile-First Required (High Priority)

```tsx
// ❌ Missing mobile consideration
<div className="flex flex-row gap-4">
<div className="w-[320px]">

// ✅ Mobile first
<div className="flex flex-col md:flex-row gap-4">
<div className="w-full lg:w-[320px]">
```

Scan layout elements for missing responsive prefixes (`sm:`, `md:`, `lg:`). Flag fixed widths with no mobile fallback.

### 🎨 Design Guide — No Arbitrary Values (High Priority)

```tsx
// ❌ Arbitrary values — breaks design system consistency
<div className="mt-[22px] text-[14px] p-[13px]">

// ✅ Design system scale
<div className="mt-4 text-sm p-3">
```

Scan for Tailwind arbitrary values (`-[...]`) in spacing, typography, and color classes.

See `.claude/contexts/frontend-quality-standards.md` for full rules and examples.

---

## Review Priority Levels

### 🚫 Critical (Block Merge)

These issues cause bugs, memory leaks, or architectural problems:

| Issue | Why It's Critical |
|-------|-------------------|
| `useEffect` for derived state | Extra render cycle, sync bugs |
| Missing cleanup in `useEffect` | Memory leaks |
| Direct state mutation (`.push()`, `.splice()`) | Silent update failures |
| Conditional hook calls | Breaks Rules of Hooks |
| `key={index}` in dynamic lists | State corruption on reorder |
| `any` type without justification | Type safety bypass |
| `useFormStatus` in same component as `<form>` | Always returns false (React 19 bug) |
| Promise created inside render with `use()` | Infinite loop |

### ⚠️ High Priority

| Issue | Impact |
|-------|--------|
| Incomplete dependency arrays | Stale closures, missing updates |
| Props typed as `any` | Runtime errors |
| Unjustified `useMemo`/`useCallback` | Unnecessary complexity |
| Missing Error Boundaries | Poor error UX |
| Controlled input initialized with `undefined` | React warning |

### 📝 Architecture/Style

| Issue | Recommendation |
|-------|----------------|
| Component > 300 lines | Split into smaller components |
| Prop drilling > 2-3 levels | Use composition or context |
| State far from usage | Colocate state |
| Custom hooks without `use` prefix | Follow naming convention |

## Quick Detection Patterns

### useEffect Abuse (Most Common Anti-Pattern)

```typescript
// ❌ WRONG: Derived state in useEffect
const [firstName, setFirstName] = useState('');
const [fullName, setFullName] = useState('');
useEffect(() => {
  setFullName(firstName + ' ' + lastName);
}, [firstName, lastName]);

// ✅ CORRECT: Compute during render
const fullName = firstName + ' ' + lastName;
```

```typescript
// ❌ WRONG: Event logic in useEffect
useEffect(() => {
  if (product.isInCart) showNotification('Added!');
}, [product]);

// ✅ CORRECT: Logic in event handler
function handleAddToCart() {
  addToCart(product);
  showNotification('Added!');
}
```

### React 19 Hook Mistakes

```typescript
// ❌ WRONG: useFormStatus in form component (always returns false)
function Form() {
  const { pending } = useFormStatus();
  return <form action={submit}><button disabled={pending}>Send</button></form>;
}

// ✅ CORRECT: useFormStatus in child component
function SubmitButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>Send</button>;
}
function Form() {
  return <form action={submit}><SubmitButton /></form>;
}
```

```typescript
// ❌ WRONG: Promise created in render (infinite loop)
function Component() {
  const data = use(fetch('/api/data')); // New promise every render!
}

// ✅ CORRECT: Promise from props or state
function Component({ dataPromise }: { dataPromise: Promise<Data> }) {
  const data = use(dataPromise);
}
```

### State Mutation Detection

```typescript
// ❌ WRONG: Mutations (no re-render)
items.push(newItem);
setItems(items);

arr[i] = newValue;
setArr(arr);

// ✅ CORRECT: Immutable updates
setItems([...items, newItem]);
setArr(arr.map((x, idx) => idx === i ? newValue : x));
```

### TypeScript Red Flags

```typescript
// ❌ Red flags to catch
const data: any = response;           // Unsafe any
const items = arr[10];                // Missing undefined check
const App: React.FC<Props> = () => {}; // Discouraged pattern

// ✅ Preferred patterns
const data: ResponseType = response;
const items = arr[10]; // with noUncheckedIndexedAccess
const App = ({ prop }: Props) => {};  // Explicit props
```

## Review Workflow

1. **Scan for critical issues first** - Check for the patterns in "Critical (Block Merge)" section
2. **Provide automated fixes** - For each issue found, reference [automated-fixes.md](references/automated-fixes.md) for copy-paste ready solutions
3. **Check React 19 usage** - See [react19-patterns.md](references/react19-patterns.md) for new API patterns
4. **Evaluate state management** - Is state colocated? Server state vs client state separation?
5. **Run performance profiling** - Check [performance-profiling.md](references/performance-profiling.md) for bundle size, re-renders, and optimization opportunities
6. **Analyze testing coverage** - Use [testing-coverage.md](references/testing-coverage.md) to identify test gaps and suggest test cases
7. **Assess TypeScript safety** - Generic components, discriminated unions, strict config
8. **Review for maintainability** - Component size, hook design, folder structure

## Reference Documents

For detailed patterns and examples:

### Core Review References
- **[react19-patterns.md](references/react19-patterns.md)** - React 19 new hooks (useActionState, useOptimistic, use), Server/Client Component boundaries
- **[antipatterns.md](references/antipatterns.md)** - Comprehensive anti-pattern catalog with fixes
- **[checklist.md](references/checklist.md)** - Full code review checklist for thorough reviews

### Enhancement References
- **[automated-fixes.md](references/automated-fixes.md)** - Copy-paste ready fixes for all common issues, organized by severity
- **[performance-profiling.md](references/performance-profiling.md)** - Bundle analysis, re-render detection, lazy loading, and optimization strategies
- **[testing-coverage.md](references/testing-coverage.md)** - Test gap identification, edge case checklists, and test templates for components/hooks

## State Management Quick Guide

| Data Type | Solution |
|-----------|----------|
| Server/async data | TanStack Query (never copy to local state) |
| Simple global UI state | Zustand (~1KB, no Provider) |
| Fine-grained derived state | Jotai (~2.4KB) |
| Component-local state | useState/useReducer |
| Form state | React 19 useActionState |

### TanStack Query Anti-Pattern

```typescript
// ❌ NEVER copy server data to local state
const { data } = useQuery({ queryKey: ['todos'], queryFn: fetchTodos });
const [todos, setTodos] = useState([]);
useEffect(() => setTodos(data), [data]);

// ✅ Query IS the source of truth
const { data: todos } = useQuery({ queryKey: ['todos'], queryFn: fetchTodos });
```

## TypeScript Config Recommendations

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "exactOptionalPropertyTypes": true
  }
}
```

`noUncheckedIndexedAccess` is critical - it catches `arr[i]` returning undefined.

## Immediate Red Flags

When reviewing, flag these immediately:

| Pattern | Problem | Fix |
|---------|---------|-----|
| `eslint-disable react-hooks/exhaustive-deps` | Hides stale closure bugs | Refactor logic |
| Component defined inside component | Remounts every render | Move outside |
| `useState(undefined)` for inputs | Uncontrolled warning | Use empty string |
| `React.FC` with generics | Generic inference breaks | Use explicit props |
| Barrel files (`index.ts`) in app code | Bundle bloat, circular deps | Direct imports |

## Enhanced Review Output Format

When conducting a review, structure the output as follows:

### Summary Section
```markdown
## Summary
- Files reviewed: X
- Critical issues: Y (with automated fixes)
- Performance concerns: Z
- Testing gaps: W
- Overall status: Ready to merge / Needs fixes / Requires significant changes
```

### Critical Issues with Automated Fixes
```markdown
## 🚫 Critical Issues (Must Fix)

For each issue:
- **File**: `path/to/file.tsx:42`
- **Issue**: [Description of the problem]
- **Impact**: [Why it's critical]
- **✅ Automated Fix**:
```typescript
// Before (Bad)
[problematic code]

// After (Good)
[fixed code]
```
```

### Performance Analysis
```markdown
## ⚡ Performance Analysis

### Bundle Impact
- Estimated size impact
- Barrel import issues
- Heavy dependencies

### Re-render Risks
- Components with unnecessary re-renders
- Missing memoization opportunities

### Optimization Opportunities
1. Lazy load suggestions
2. Code splitting recommendations
3. Virtualization needs
```

### Testing Coverage Analysis
```markdown
## 🧪 Testing Coverage Analysis

### Missing Test Scenarios
- [ ] Error state handling
- [ ] Loading state display
- [ ] Empty state
- [ ] Edge cases

### Suggested Test Cases
```typescript
// Concrete test examples for missing coverage
```

### Edge Cases Not Covered
- List of specific scenarios
```

### Standard Sections
Continue with standard review sections:
- ⚠️ High Priority Issues
- 📝 Architecture/Style Suggestions
- ✨ Positive Observations

## Usage Examples

### Basic Review
```
"Use typescript-react-reviewer to review src/components/Dashboard.tsx"
```
Output includes: critical issues + automated fixes + performance analysis + testing gaps

### Focused Performance Review
```
"Check performance issues in src/hooks/useData.ts using typescript-react-reviewer"
```

### Testing Coverage Focus
```
"Review testing coverage for src/components/Form.tsx with typescript-react-reviewer"
```