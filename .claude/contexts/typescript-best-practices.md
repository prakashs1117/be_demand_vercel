# TypeScript Best Practices

Comprehensive guidelines for writing clean, type-safe TypeScript code.

## Type System Fundamentals

### Use Explicit Types When Necessary

```typescript
// Good: Explicit when inference isn't clear
const userConfig: UserConfig = {
  theme: 'dark',
  notifications: true
};

// Good: Let TypeScript infer simple types
const userName = 'John'; // inferred as string
const userAge = 30; // inferred as number
```

### Avoid `any` - Use `unknown` Instead

```typescript
// Bad: Using any loses type safety
function processData(data: any) {
  return data.value; // No type checking
}

// Good: Use unknown and type guards
function processData(data: unknown) {
  if (isValidData(data)) {
    return data.value; // Type-safe after guard
  }
  throw new Error('Invalid data');
}

function isValidData(data: unknown): data is DataType {
  return typeof data === 'object' && data !== null && 'value' in data;
}
```

## Type Inference

### Let TypeScript Infer When Obvious

```typescript
// Good: Inference is clear
const numbers = [1, 2, 3]; // number[]
const user = { name: 'Alice', age: 25 }; // { name: string; age: number }

// Good: Explicit when needed
const mixedArray: (string | number)[] = [];
const callback: (value: string) => void = (value) => console.log(value);
```

## Generics

### Use Generics for Reusable, Type-Safe Code

```typescript
// Good: Generic function
function identity<T>(value: T): T {
  return value;
}

// Good: Generic interface
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// Good: Constrained generics
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// Good: Default generic types
interface PageProps<T = any> {
  data: T;
  isLoading: boolean;
}
```

## Utility Types

### Leverage Built-in Utility Types

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  age: number;
}

// Partial: Make all properties optional
type PartialUser = Partial<User>;

// Required: Make all properties required
type RequiredUser = Required<PartialUser>;

// Pick: Select specific properties
type UserPreview = Pick<User, 'id' | 'name'>;

// Omit: Exclude specific properties
type UserWithoutEmail = Omit<User, 'email'>;

// Record: Create object type with specific keys
type UserRoles = Record<string, 'admin' | 'user' | 'guest'>;

// ReturnType: Extract function return type
function getUser() {
  return { id: '1', name: 'John' };
}
type UserReturn = ReturnType<typeof getUser>;
```

## Interface vs Type

### When to Use Interface

```typescript
// Good: Use interface for object shapes
interface User {
  id: string;
  name: string;
}

// Good: Interfaces can be extended
interface Employee extends User {
  employeeId: string;
  department: string;
}

// Good: Interfaces can be merged (declaration merging)
interface User {
  email?: string; // Adds to existing User interface
}
```

### When to Use Type

```typescript
// Good: Use type for unions
type Status = 'pending' | 'active' | 'inactive';

// Good: Use type for complex types
type Callback = (data: string) => void;

// Good: Use type for mapped types
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

// Good: Use type for conditional types
type IsString<T> = T extends string ? true : false;
```

## Strict Mode Configuration

### Enable Strict Mode in tsconfig.json

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true
  }
}
```

## Null and Undefined Handling

### Use Optional Chaining and Nullish Coalescing

```typescript
// Good: Optional chaining
const userName = user?.profile?.name;

// Good: Nullish coalescing
const displayName = userName ?? 'Anonymous';

// Good: Type guards for null checks
function processUser(user: User | null) {
  if (!user) return;

  // user is User here
  console.log(user.name);
}

// Good: Non-null assertion (use sparingly, only when certain)
const element = document.getElementById('app')!;
```

## Type Guards

### Create Custom Type Guards

```typescript
// Good: Type predicate
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

// Good: Discriminated unions
interface Circle {
  kind: 'circle';
  radius: number;
}

interface Square {
  kind: 'square';
  sideLength: number;
}

type Shape = Circle | Square;

function getArea(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'square':
      return shape.sideLength ** 2;
  }
}
```

## Function Types

### Properly Type Functions

```typescript
// Good: Function type
type MathOperation = (a: number, b: number) => number;

// Good: Optional and default parameters
function greet(name: string, greeting: string = 'Hello'): string {
  return `${greeting}, ${name}!`;
}

// Good: Rest parameters
function sum(...numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}

// Good: Function overloads
function process(value: string): string;
function process(value: number): number;
function process(value: string | number): string | number {
  if (typeof value === 'string') {
    return value.toUpperCase();
  }
  return value * 2;
}
```

## React Component Props

### Type React Components Properly

```typescript
// Good: Interface for props
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

// Good: Functional component with props
const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant}`}
    >
      {label}
    </button>
  );
};

// Good: Generic component
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return <div>{items.map(renderItem)}</div>;
}
```

## Common Patterns

### Const Assertions

```typescript
// Good: Const assertion for literal types
const colors = ['red', 'green', 'blue'] as const;
type Color = typeof colors[number]; // 'red' | 'green' | 'blue'

// Good: Const assertion for objects
const config = {
  apiUrl: 'https://api.example.com',
  timeout: 5000
} as const;
```

### Index Signatures

```typescript
// Good: Index signature
interface StringMap {
  [key: string]: string;
}

// Better: Use Record utility type
type StringMap = Record<string, string>;

// Good: With known keys
interface Config {
  name: string;
  version: string;
  [key: string]: string | number; // Additional dynamic properties
}
```

## Common Anti-Patterns to Avoid

### Don't Use `any`

```typescript
// Bad
function processData(data: any) { /* ... */ }

// Good
function processData<T>(data: T) { /* ... */ }
// or
function processData(data: unknown) { /* ... */ }
```

### Don't Ignore TypeScript Errors with `@ts-ignore`

```typescript
// Bad
// @ts-ignore
const result = riskyOperation();

// Good: Fix the underlying issue or use proper type casting
const result = riskyOperation() as ExpectedType;
```

### Don't Use Non-Null Assertion Unnecessarily

```typescript
// Bad: Risky if element doesn't exist
const element = document.getElementById('app')!;

// Good: Handle null case
const element = document.getElementById('app');
if (element) {
  // Use element safely
}
```

### Don't Use Empty Interfaces

```typescript
// Bad
interface Props {}

// Good: Use a type if no properties
type Props = Record<string, never>;
// or simply omit if truly empty
```

## Advanced TypeScript

### Mapped Types

```typescript
// Good: Create variations of types
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

type Optional<T> = {
  [P in keyof T]?: T[P];
};
```

### Conditional Types

```typescript
// Good: Conditional type logic
type NonNullable<T> = T extends null | undefined ? never : T;

type Flatten<T> = T extends Array<infer U> ? U : T;
```

### Template Literal Types

```typescript
// Good: String manipulation at type level
type EventName = 'click' | 'focus' | 'blur';
type HandlerName = `on${Capitalize<EventName>}`;
// 'onClick' | 'onFocus' | 'onBlur'
```

## Key Takeaways

1. **Enable strict mode** in tsconfig.json
2. **Avoid `any`** - use `unknown` or proper types
3. **Use generics** for reusable, type-safe code
4. **Leverage utility types** (Partial, Pick, Omit, etc.)
5. **Create type guards** for runtime type checking
6. **Use discriminated unions** for complex data modeling
7. **Prefer interfaces** for object shapes, **types** for unions
8. **Handle null/undefined** explicitly with optional chaining
9. **Write type-safe** React components with proper prop types
10. **Don't ignore TypeScript errors** - fix the root cause
