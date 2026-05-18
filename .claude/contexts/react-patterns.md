# React Patterns and Best Practices

Modern React development patterns for building maintainable, performant applications.

## Functional Components

### Always Use Functional Components

```typescript
// Good: Functional component
const UserProfile: React.FC<UserProfileProps> = ({ user }) => {
  return (
    <div className="user-profile">
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
};

// Avoid: Class components (unless absolutely necessary)
class UserProfile extends React.Component<UserProfileProps> {
  render() {
    return <div>...</div>;
  }
}
```

## Component Structure

### Organize Components Logically

```typescript
// Good: Clear component structure
import React, { useState, useEffect } from 'react';
import { fetchUserData } from './api';
import { UserData } from './types';

interface UserDashboardProps {
  userId: string;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ userId }) => {
  // 1. State declarations
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 2. Effects
  useEffect(() => {
    loadUserData();
  }, [userId]);

  // 3. Helper functions
  const loadUserData = async () => {
    try {
      setIsLoading(true);
      const data = await fetchUserData(userId);
      setUser(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Render logic
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!user) return null;

  return (
    <div className="dashboard">
      <UserHeader user={user} />
      <UserStats user={user} />
    </div>
  );
};
```

## useState Hook

### Use State Correctly

```typescript
// Good: Simple state
const [count, setCount] = useState(0);

// Good: Object state
const [user, setUser] = useState<User>({
  name: '',
  email: ''
});

// Good: Functional updates for state based on previous value
const incrementCount = () => {
  setCount(prevCount => prevCount + 1);
};

// Good: Multiple related state values
const [form, setForm] = useState({
  username: '',
  email: '',
  password: ''
});

// Update specific field
const updateField = (field: keyof typeof form, value: string) => {
  setForm(prev => ({ ...prev, [field]: value }));
};
```

## useEffect Hook

### Properly Manage Side Effects

```typescript
// Good: Fetch data on mount
useEffect(() => {
  fetchData();
}, []); // Empty dependency array = run once

// Good: React to prop/state changes
useEffect(() => {
  if (userId) {
    loadUserData(userId);
  }
}, [userId]); // Re-run when userId changes

// Good: Cleanup subscriptions
useEffect(() => {
  const subscription = dataStream.subscribe(handleData);

  return () => {
    subscription.unsubscribe(); // Cleanup
  };
}, []);

// Good: Async operations
useEffect(() => {
  let isMounted = true;

  const loadData = async () => {
    const data = await fetchData();
    if (isMounted) {
      setData(data);
    }
  };

  loadData();

  return () => {
    isMounted = false;
  };
}, []);
```

### Common useEffect Mistakes to Avoid

```typescript
// Bad: Missing dependencies
useEffect(() => {
  console.log(user.name); // user not in dependencies
}, []);

// Good: Include all dependencies
useEffect(() => {
  console.log(user.name);
}, [user]);

// Bad: Infinite loop
useEffect(() => {
  setCount(count + 1); // Creates infinite loop
}, [count]);

// Good: Use functional update or different dependency
useEffect(() => {
  setCount(prev => prev + 1);
}, [someOtherDependency]);
```

## useCallback Hook

### Memoize Callbacks to Prevent Unnecessary Re-renders

```typescript
// Good: Memoize callback passed to child components
const ParentComponent: React.FC = () => {
  const [count, setCount] = useState(0);

  const handleClick = useCallback(() => {
    setCount(prev => prev + 1);
  }, []); // No dependencies, callback never changes

  return <ChildComponent onClick={handleClick} />;
};

// Good: With dependencies
const handleSubmit = useCallback(async () => {
  await submitForm(formData);
}, [formData]); // Recreate when formData changes
```

## useMemo Hook

### Memoize Expensive Computations

```typescript
// Good: Memoize expensive calculations
const ExpensiveComponent: React.FC<{ items: Item[] }> = ({ items }) => {
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => a.value - b.value);
  }, [items]); // Only recompute when items change

  return <ItemList items={sortedItems} />;
};

// Bad: Don't overuse useMemo for simple operations
const SimpleComponent = () => {
  const doubled = useMemo(() => count * 2, [count]); // Unnecessary
  // Just use: const doubled = count * 2;
};
```

## useRef Hook

### Use Refs for DOM Access and Mutable Values

```typescript
// Good: DOM reference
const InputComponent: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <>
      <input ref={inputRef} type="text" />
      <button onClick={focusInput}>Focus Input</button>
    </>
  );
};

// Good: Store mutable value that doesn't trigger re-render
const TimerComponent: React.FC = () => {
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      console.log('Tick');
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return <div>Timer running</div>;
};
```

## Custom Hooks

### Create Reusable Logic with Custom Hooks

```typescript
// Good: Custom hook for data fetching
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(url);
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, isLoading, error };
}

// Usage
const UserComponent: React.FC = () => {
  const { data: user, isLoading, error } = useFetch<User>('/api/user');

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>{user?.name}</div>;
};

// Good: Custom hook for form handling
function useForm<T>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  const handleChange = (field: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [field]: value }));
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
  };

  return { values, errors, handleChange, setErrors, reset };
}
```

## Component Composition

### Build Components from Smaller Pieces

```typescript
// Good: Composition over inheritance
const Card: React.FC<React.PropsWithChildren> = ({ children }) => {
  return <div className="card">{children}</div>;
};

const CardHeader: React.FC<React.PropsWithChildren> = ({ children }) => {
  return <div className="card-header">{children}</div>;
};

const CardBody: React.FC<React.PropsWithChildren> = ({ children }) => {
  return <div className="card-body">{children}</div>;
};

// Usage
const UserCard: React.FC<{ user: User }> = ({ user }) => {
  return (
    <Card>
      <CardHeader>
        <h3>{user.name}</h3>
      </CardHeader>
      <CardBody>
        <p>{user.email}</p>
        <p>{user.role}</p>
      </CardBody>
    </Card>
  );
};
```

## Props Patterns

### Handle Props Effectively

```typescript
// Good: Destructure props
const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false,
  ...rest
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant}`}
      {...rest}
    >
      {label}
    </button>
  );
};

// Good: Spread native props
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, ...inputProps }) => {
  return (
    <div>
      <label>{label}</label>
      <input {...inputProps} />
      {error && <span className="error">{error}</span>}
    </div>
  );
};

// Good: Render props pattern
interface DataLoaderProps<T> {
  url: string;
  render: (data: T) => React.ReactNode;
}

function DataLoader<T>({ url, render }: DataLoaderProps<T>) {
  const { data, isLoading } = useFetch<T>(url);

  if (isLoading) return <div>Loading...</div>;
  if (!data) return null;

  return <>{render(data)}</>;
}
```

## State Management

### Choose Appropriate State Management

```typescript
// Good: Local state for component-specific data
const Counter: React.FC = () => {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
};

// Good: Context for shared state
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ThemeProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook for context
const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

// Good: useReducer for complex state logic
const [state, dispatch] = useReducer(reducer, initialState);
```

## Performance Optimization

### Optimize Rendering Performance

```typescript
// Good: React.memo for expensive components
const ExpensiveComponent = React.memo<ExpensiveComponentProps>(
  ({ data }) => {
    // Expensive rendering logic
    return <div>{/* ... */}</div>;
  },
  (prevProps, nextProps) => {
    // Custom comparison function
    return prevProps.data.id === nextProps.data.id;
  }
);

// Good: Code splitting with lazy loading
const HeavyComponent = lazy(() => import('./HeavyComponent'));

const App: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <HeavyComponent />
    </Suspense>
  );
};

// Good: Virtualization for long lists
import { FixedSizeList } from 'react-window';

const LargeList: React.FC<{ items: Item[] }> = ({ items }) => {
  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>{items[index].name}</div>
      )}
    </FixedSizeList>
  );
};
```

## Error Boundaries

### Handle Errors Gracefully

```typescript
// Good: Error boundary class component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <MyComponent />
    </ErrorBoundary>
  );
};
```

## Common Anti-Patterns to Avoid

### Don't Mutate State Directly

```typescript
// Bad
const [items, setItems] = useState([1, 2, 3]);
items.push(4); // Mutation!
setItems(items);

// Good
setItems(prev => [...prev, 4]);
```

### Don't Forget Dependency Arrays

```typescript
// Bad: Missing dependencies
useEffect(() => {
  fetchData(userId);
}, []); // userId not included!

// Good
useEffect(() => {
  fetchData(userId);
}, [userId]);
```

### Don't Use Index as Key

```typescript
// Bad
{items.map((item, index) => (
  <li key={index}>{item.name}</li>
))}

// Good: Use unique identifier
{items.map(item => (
  <li key={item.id}>{item.name}</li>
))}
```

## Key Takeaways

1. **Use functional components** with hooks
2. **Structure components** logically (state, effects, helpers, render)
3. **Memoize callbacks** with useCallback to prevent unnecessary re-renders
4. **Memoize expensive computations** with useMemo
5. **Create custom hooks** for reusable logic
6. **Use composition** over inheritance
7. **Optimize performance** with React.memo, lazy loading, and virtualization
8. **Handle errors** with error boundaries
9. **Manage state** appropriately (local vs context vs external)
10. **Include proper dependencies** in useEffect arrays
