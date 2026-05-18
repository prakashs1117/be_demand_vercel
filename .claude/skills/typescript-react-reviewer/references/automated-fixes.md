# Automated Fix Suggestions

This reference provides copy-paste ready fixes for all issues identified by the TypeScript + React reviewer skill. Each pattern includes detection, fix strategy, before/after code, and explanation.

## Critical Issues (Block Merge)

### 1. useEffect for Derived State

**Detection**: State setter inside useEffect that depends on other state values.

**Impact**: Extra render cycle, potential synchronization bugs, unnecessary complexity.

**Fix Strategy**: Remove useEffect and compute value during render.

#### Before (Bad)
```typescript
const [firstName, setFirstName] = useState('John');
const [lastName, setLastName] = useState('Doe');
const [fullName, setFullName] = useState('');

useEffect(() => {
  setFullName(firstName + ' ' + lastName);
}, [firstName, lastName]);
```

#### After (Good)
```typescript
const [firstName, setFirstName] = useState('John');
const [lastName, setLastName] = useState('Doe');

// Compute during render - no extra render cycle
const fullName = firstName + ' ' + lastName;
```

**Explanation**: Derived state should be computed during render, not synchronized via useEffect. This eliminates the extra render cycle and potential sync bugs.

---

### 2. useEffect for Event Logic

**Detection**: useEffect that responds to state changes but contains logic that should happen in an event handler.

**Impact**: Logic runs at wrong time, potential infinite loops, confusing flow.

**Fix Strategy**: Move logic to the event handler where the state change originates.

#### Before (Bad)
```typescript
const [product, setProduct] = useState(null);

useEffect(() => {
  if (product?.isInCart) {
    showNotification('Added to cart!');
  }
}, [product]);

function handleAddToCart(item) {
  setProduct({ ...item, isInCart: true });
}
```

#### After (Good)
```typescript
const [product, setProduct] = useState(null);

function handleAddToCart(item) {
  setProduct({ ...item, isInCart: true });
  showNotification('Added to cart!');
}
```

**Explanation**: Event-driven logic belongs in event handlers, not useEffect. This makes the flow explicit and prevents the logic from running when product changes for other reasons.

---

### 3. Missing Cleanup in useEffect

**Detection**: useEffect with subscriptions, timers, or listeners without a cleanup function.

**Impact**: Memory leaks, stale event handlers, performance degradation.

**Fix Strategy**: Return cleanup function that cancels subscriptions/timers.

#### Before (Bad)
```typescript
useEffect(() => {
  const timer = setInterval(() => {
    console.log('Tick');
  }, 1000);
}, []);

useEffect(() => {
  socket.on('message', handleMessage);
}, []);
```

#### After (Good)
```typescript
useEffect(() => {
  const timer = setInterval(() => {
    console.log('Tick');
  }, 1000);

  return () => clearInterval(timer);
}, []);

useEffect(() => {
  socket.on('message', handleMessage);

  return () => {
    socket.off('message', handleMessage);
  };
}, []);
```

**Explanation**: Always clean up side effects to prevent memory leaks. Return a function that undoes what the effect did.

---

### 4. Direct State Mutation

**Detection**: Array/object methods that mutate (push, splice, sort) followed by setState.

**Impact**: React doesn't detect the change, component doesn't re-render, silent bugs.

**Fix Strategy**: Use immutable update patterns.

#### Before (Bad)
```typescript
const [items, setItems] = useState([1, 2, 3]);
const [user, setUser] = useState({ name: 'John', age: 30 });

// Mutations - NO RE-RENDER
items.push(4);
setItems(items);

user.age = 31;
setUser(user);

items[0] = 99;
setItems(items);
```

#### After (Good)
```typescript
const [items, setItems] = useState([1, 2, 3]);
const [user, setUser] = useState({ name: 'John', age: 30 });

// Immutable updates - RE-RENDERS
setItems([...items, 4]);

setUser({ ...user, age: 31 });

setItems(items.map((item, i) => i === 0 ? 99 : item));
```

**Explanation**: React compares references to detect changes. Mutating the same object/array means same reference, so React thinks nothing changed.

---

### 5. Conditional Hook Calls

**Detection**: Hooks inside if statements, loops, or nested functions.

**Impact**: Breaks Rules of Hooks, causes crashes or corrupt state.

**Fix Strategy**: Always call hooks at top level, use conditions inside hooks instead.

#### Before (Bad)
```typescript
function Component({ userId }) {
  if (userId) {
    const user = useUser(userId); // WRONG - conditional hook
  }

  const items = data.map(item => {
    const processed = useProcess(item); // WRONG - hook in loop
    return processed;
  });
}
```

#### After (Good)
```typescript
function Component({ userId }) {
  // Call hook unconditionally, handle condition inside
  const user = useUser(userId ?? null);

  // Move hook call outside loop
  const processedItems = useProcessedItems(data);
}

function useProcessedItems(data) {
  return useMemo(() => data.map(processData), [data]);
}
```

**Explanation**: Hooks must be called in the same order every render. Conditional calls break this guarantee.

---

### 6. key={index} in Dynamic Lists

**Detection**: Array index used as key prop in dynamic lists that can reorder/filter.

**Impact**: State corruption, incorrect DOM updates, subtle bugs.

**Fix Strategy**: Use stable unique identifier from data.

#### Before (Bad)
```typescript
const [todos, setTodos] = useState([...]);

return todos.map((todo, index) => (
  <TodoItem key={index} todo={todo} /> // WRONG
));
```

#### After (Good)
```typescript
const [todos, setTodos] = useState([...]);

return todos.map((todo) => (
  <TodoItem key={todo.id} todo={todo} /> // Stable ID
));

// If no ID exists, generate stable one
const todosWithIds = useMemo(() =>
  todos.map(todo => ({ ...todo, id: todo.id ?? crypto.randomUUID() }))
, [todos]);
```

**Explanation**: Index as key causes React to misidentify elements when list order changes, leading to state being associated with wrong elements.

---

### 7. any Type Without Justification

**Detection**: `any` type used without explanation comment.

**Impact**: Type safety bypass, runtime errors, defeats TypeScript's purpose.

**Fix Strategy**: Use proper types, unknown, or generic constraints.

#### Before (Bad)
```typescript
function processData(data: any) {
  return data.items.map((item: any) => item.value);
}

const response: any = await fetch('/api/data').then(r => r.json());
```

#### After (Good)
```typescript
interface ApiResponse {
  items: Array<{ value: string }>;
}

function processData(data: ApiResponse) {
  return data.items.map(item => item.value);
}

const response: ApiResponse = await fetch('/api/data').then(r => r.json());

// Or if type is truly unknown, use unknown
function logData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'items' in data) {
    console.log(data);
  }
}
```

**Explanation**: `any` disables type checking. Use proper types or `unknown` (which requires type guards).

---

### 8. useFormStatus in Form Component (React 19)

**Detection**: `useFormStatus` called in the same component that renders the `<form>`.

**Impact**: Hook always returns `{ pending: false }` - doesn't work as expected.

**Fix Strategy**: Move `useFormStatus` to a child component inside the form.

#### Before (Bad)
```typescript
function ContactForm() {
  const { pending } = useFormStatus(); // WRONG - always false

  return (
    <form action={submitAction}>
      <input name="email" />
      <button disabled={pending}>Submit</button>
    </form>
  );
}
```

#### After (Good)
```typescript
function SubmitButton() {
  const { pending } = useFormStatus(); // CORRECT - reads form context
  return <button type="submit" disabled={pending}>Submit</button>;
}

function ContactForm() {
  return (
    <form action={submitAction}>
      <input name="email" />
      <SubmitButton />
    </form>
  );
}
```

**Explanation**: `useFormStatus` reads context from the nearest parent `<form>`. It must be called in a component that's a descendant of the form, not the form itself.

---

### 9. Promise Created in Render with use() (React 19)

**Detection**: `use()` hook called with a promise created inside the component body.

**Impact**: Infinite loop - new promise every render triggers re-render.

**Fix Strategy**: Pass promise from props, state, or cache it outside render.

#### Before (Bad)
```typescript
function UserProfile({ userId }) {
  // NEW PROMISE EVERY RENDER - INFINITE LOOP
  const user = use(fetch(`/api/users/${userId}`).then(r => r.json()));

  return <div>{user.name}</div>;
}
```

#### After (Good)
```typescript
// Option 1: Promise from props
function UserProfile({ userPromise }: { userPromise: Promise<User> }) {
  const user = use(userPromise);
  return <div>{user.name}</div>;
}

// Option 2: Cache the promise
const userCache = new Map<string, Promise<User>>();

function UserProfile({ userId }) {
  if (!userCache.has(userId)) {
    userCache.set(userId,
      fetch(`/api/users/${userId}`).then(r => r.json())
    );
  }
  const user = use(userCache.get(userId)!);
  return <div>{user.name}</div>;
}

// Option 3: Use a data fetching library (best)
function UserProfile({ userId }) {
  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetch(`/api/users/${userId}`).then(r => r.json())
  });
  return <div>{user.name}</div>;
}
```

**Explanation**: `use()` suspends on the promise. If you create a new promise every render, it suspends again, causing infinite loop.

---

## High Priority Issues

### 10. Incomplete Dependency Arrays

**Detection**: useEffect/useCallback/useMemo missing dependencies that ESLint warns about.

**Impact**: Stale closures, missing updates, hard-to-debug bugs.

**Fix Strategy**: Add all dependencies OR restructure to eliminate them.

#### Before (Bad)
```typescript
function SearchResults({ query }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetchResults(query).then(setResults);
  }, []); // Missing query dependency

  const handleClick = useCallback(() => {
    console.log(query); // Stale query value
  }, []); // Missing query dependency
}
```

#### After (Good)
```typescript
function SearchResults({ query }) {
  const [results, setResults] = useState([]);

  // Add all dependencies
  useEffect(() => {
    fetchResults(query).then(setResults);
  }, [query]);

  // Add dependency
  const handleClick = useCallback(() => {
    console.log(query);
  }, [query]);

  // OR eliminate need for dependency
  const handleClick = useCallback((currentQuery: string) => {
    console.log(currentQuery);
  }, []);
  // Call with: handleClick(query)
}
```

**Explanation**: Omitting dependencies captures stale values in closures. Add them or restructure to avoid capturing them.

---

### 11. Props Typed as any

**Detection**: Component props interface uses `any` type.

**Impact**: No type safety, runtime errors, defeats TypeScript.

**Fix Strategy**: Define proper prop types.

#### Before (Bad)
```typescript
interface Props {
  data: any;
  onSubmit: any;
  config: any;
}

function Component({ data, onSubmit, config }: Props) {
  return <div>{data.items}</div>; // No type safety
}
```

#### After (Good)
```typescript
interface Item {
  id: string;
  name: string;
}

interface Config {
  theme: 'light' | 'dark';
  pageSize: number;
}

interface Props {
  data: { items: Item[] };
  onSubmit: (values: Record<string, string>) => void;
  config: Config;
}

function Component({ data, onSubmit, config }: Props) {
  return <div>{data.items}</div>; // Type-safe
}
```

**Explanation**: Proper prop types enable autocomplete, catch errors at compile time, and serve as documentation.

---

### 12. Unjustified useMemo/useCallback

**Detection**: Memoization without clear performance benefit or actual problem to solve.

**Impact**: Premature optimization, added complexity, harder to read.

**Fix Strategy**: Remove unless profiling shows benefit OR needed for dependency array.

#### Before (Bad)
```typescript
function Component({ items }) {
  // Unnecessary - simple operation, no re-render issue
  const count = useMemo(() => items.length, [items]);

  // Unnecessary - not passed as prop or dependency
  const handleClick = useCallback(() => {
    console.log('clicked');
  }, []);

  return <div>{count}</div>;
}
```

#### After (Good)
```typescript
function Component({ items }) {
  // Simple computation - no memo needed
  const count = items.length;

  // Regular function - not a perf issue
  const handleClick = () => {
    console.log('clicked');
  };

  return <div>{count}</div>;
}

// Good use case: Expensive calculation
function ExpensiveComponent({ data }) {
  const processedData = useMemo(() => {
    return data.map(item => expensiveTransform(item));
  }, [data]);

  return <List items={processedData} />;
}

// Good use case: Passed to memo'd child
const MemoChild = React.memo(Child);

function Parent() {
  const handleClick = useCallback(() => {
    doSomething();
  }, []); // Prevents MemoChild re-render

  return <MemoChild onClick={handleClick} />;
}
```

**Explanation**: Memoization has overhead. Only use when profiling shows benefit or needed for referential equality in dependencies.

---

### 13. Missing Error Boundaries

**Detection**: No ErrorBoundary component wrapping feature areas.

**Impact**: Entire app crashes instead of graceful degradation.

**Fix Strategy**: Add ErrorBoundary components around feature sections.

#### Before (Bad)
```typescript
function App() {
  return (
    <div>
      <Header />
      <UserDashboard /> {/* If this crashes, whole app dies */}
      <Footer />
    </div>
  );
}
```

#### After (Good)
```typescript
import { ErrorBoundary } from 'react-error-boundary';

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

function App() {
  return (
    <div>
      <Header />
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <UserDashboard /> {/* Isolated - crash doesn't affect app */}
      </ErrorBoundary>
      <Footer />
    </div>
  );
}
```

**Explanation**: Error boundaries catch rendering errors and show fallback UI instead of crashing the entire app.

---

### 14. Controlled Input Initialized with undefined

**Detection**: Controlled input with value from state that starts as `undefined`.

**Impact**: React warning about switching from uncontrolled to controlled.

**Fix Strategy**: Initialize with empty string or actual value, never undefined.

#### Before (Bad)
```typescript
function Form() {
  const [email, setEmail] = useState(); // undefined
  const [name, setName] = useState<string>(); // undefined

  return (
    <>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input value={name} onChange={e => setName(e.target.value)} />
    </>
  );
}
```

#### After (Good)
```typescript
function Form() {
  const [email, setEmail] = useState(''); // Empty string
  const [name, setName] = useState<string>(''); // Empty string with type

  return (
    <>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input value={name} onChange={e => setName(e.target.value)} />
    </>
  );
}

// Or if value might be null from API
function EditForm({ user }: { user: User | null }) {
  const [name, setName] = useState(user?.name ?? '');

  return (
    <input value={name} onChange={e => setName(e.target.value)} />
  );
}
```

**Explanation**: Controlled inputs must have a string value prop. Undefined makes it uncontrolled, then setting it makes it controlled - React warns about this switch.

---

## Architecture/Style Issues

### 15. Component Defined Inside Component

**Detection**: Component declared inside another component's body.

**Impact**: Remounts on every parent render, loses state, performance issue.

**Fix Strategy**: Move component definition outside parent or use useMemo (if must stay inside).

#### Before (Bad)
```typescript
function ParentComponent() {
  const [count, setCount] = useState(0);

  // WRONG - New component every render
  function ChildComponent({ name }: { name: string }) {
    const [value, setValue] = useState(0);
    return <div>{name}: {value}</div>;
  }

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Re-render</button>
      <ChildComponent name="Test" /> {/* Loses state on every re-render */}
    </div>
  );
}
```

#### After (Good)
```typescript
// Move outside - maintains identity across renders
function ChildComponent({ name }: { name: string }) {
  const [value, setValue] = useState(0);
  return <div>{name}: {value}</div>;
}

function ParentComponent() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Re-render</button>
      <ChildComponent name="Test" /> {/* Preserves state */}
    </div>
  );
}
```

**Explanation**: Components defined inside other components get new identities every render, causing React to unmount and remount them, losing all state.

---

### 16. Prop Drilling Beyond 2-3 Levels

**Detection**: Props passed through multiple intermediate components that don't use them.

**Impact**: Hard to maintain, refactoring nightmare, unclear data flow.

**Fix Strategy**: Use composition, context, or state management.

#### Before (Bad)
```typescript
function App() {
  const [user, setUser] = useState(...);
  return <Layout user={user} setUser={setUser} />;
}

function Layout({ user, setUser }) {
  return <Sidebar user={user} setUser={setUser} />;
}

function Sidebar({ user, setUser }) {
  return <UserMenu user={user} setUser={setUser} />;
}

function UserMenu({ user, setUser }) {
  // Finally used here - 3 levels of drilling
  return <div onClick={() => setUser(null)}>{user.name}</div>;
}
```

#### After (Good - Context)
```typescript
const UserContext = createContext<UserContextType>(null!);

function App() {
  const [user, setUser] = useState(...);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Layout />
    </UserContext.Provider>
  );
}

function Layout() {
  return <Sidebar />; // No props
}

function Sidebar() {
  return <UserMenu />; // No props
}

function UserMenu() {
  const { user, setUser } = useContext(UserContext); // Direct access
  return <div onClick={() => setUser(null)}>{user.name}</div>;
}
```

**Explanation**: Prop drilling makes code brittle. Context or composition patterns keep components decoupled from intermediate layers.

---

### 17. Large Component (>300 lines)

**Detection**: Component file exceeds 300 lines.

**Impact**: Hard to understand, test, and maintain. Often doing too much.

**Fix Strategy**: Extract sub-components, custom hooks, or utility functions.

#### Fix Pattern
```typescript
// Before: 500-line UserDashboard component

// After: Split into focused pieces

// UserDashboard.tsx (main component - ~100 lines)
function UserDashboard() {
  const userData = useUserData(); // Extract data fetching
  const stats = useUserStats(userData); // Extract calculations

  return (
    <div>
      <UserHeader user={userData.user} />
      <UserStats stats={stats} />
      <UserActivity activities={userData.activities} />
    </div>
  );
}

// useUserData.ts (custom hook - ~50 lines)
function useUserData() {
  const { data } = useQuery(...);
  return useMemo(() => processUserData(data), [data]);
}

// useUserStats.ts (custom hook - ~30 lines)
function useUserStats(userData) {
  return useMemo(() => calculateStats(userData), [userData]);
}

// UserHeader.tsx (component - ~40 lines)
// UserStats.tsx (component - ~60 lines)
// UserActivity.tsx (component - ~80 lines)
```

**Explanation**: Break large components into smaller, focused pieces. Each should have a single responsibility. Extract logic into hooks, presentation into components.

---

## Quick Reference: Common Fix Patterns

### Immutable Updates

```typescript
// Array - Add
setItems([...items, newItem])

// Array - Remove
setItems(items.filter(item => item.id !== removeId))

// Array - Update
setItems(items.map(item => item.id === updateId ? { ...item, ...updates } : item))

// Array - Replace at index
setItems(items.map((item, i) => i === index ? newItem : item))

// Object - Update property
setUser({ ...user, name: newName })

// Object - Nested update
setData({ ...data, settings: { ...data.settings, theme: 'dark' } })

// Object - Remove property
const { removeThis, ...rest } = user;
setUser(rest);
```

### Cleanup Patterns

```typescript
// Timer cleanup
useEffect(() => {
  const id = setTimeout(() => {}, 1000);
  return () => clearTimeout(id);
}, []);

// Interval cleanup
useEffect(() => {
  const id = setInterval(() => {}, 1000);
  return () => clearInterval(id);
}, []);

// Event listener cleanup
useEffect(() => {
  const handler = () => {};
  window.addEventListener('resize', handler);
  return () => window.removeEventListener('resize', handler);
}, []);

// Subscription cleanup
useEffect(() => {
  const sub = observable.subscribe(handler);
  return () => sub.unsubscribe();
}, []);

// AbortController cleanup
useEffect(() => {
  const controller = new AbortController();
  fetch('/api/data', { signal: controller.signal });
  return () => controller.abort();
}, []);
```

### Type Narrowing

```typescript
// Unknown to specific type
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'id' in data) {
    console.log(data.id); // Type-safe
  }
}

// Union type narrowing
type Result = { success: true; data: Data } | { success: false; error: string };

function handleResult(result: Result) {
  if (result.success) {
    console.log(result.data); // TypeScript knows data exists
  } else {
    console.log(result.error); // TypeScript knows error exists
  }
}

// Array element safety
const item = arr[0]; // Could be undefined
if (item) {
  console.log(item.name); // Safe
}
```
