# Testing Coverage Analysis Guide

This reference provides systematic patterns for identifying test gaps and creating comprehensive test coverage for React applications. Focus on testing behavior and user experience, not implementation details.

## Testing Philosophy

**What to test:**
- User interactions and workflows
- Edge cases and error states
- Accessibility (keyboard nav, screen readers)
- Integration between components
- Critical business logic

**What NOT to test:**
- Implementation details (state variable names, internal functions)
- Third-party library internals
- Trivial code (getters, setters)
- Static content or styling

## Component Testing

### 1. User Interaction Testing

**Purpose**: Verify component responds correctly to user actions.

**When to test**: Every interactive component (buttons, forms, modals, etc).

#### Test Template

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';

describe('Counter', () => {
  it('increments count when button clicked', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    // Find element by accessible role/text
    const button = screen.getByRole('button', { name: /increment/i });
    const count = screen.getByText(/count: 0/i);

    // Simulate user interaction
    await user.click(button);

    // Assert new state
    expect(screen.getByText(/count: 1/i)).toBeInTheDocument();
  });

  it('decrements count when decrement button clicked', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    const decrementButton = screen.getByRole('button', { name: /decrement/i });

    await user.click(decrementButton);

    expect(screen.getByText(/count: -1/i)).toBeInTheDocument();
  });
});
```

**Edge Cases to Cover**:
- Multiple rapid clicks
- Click while disabled
- Keyboard interactions (Enter, Space)
- Touch events on mobile

---

### 2. Form Testing

**Purpose**: Verify form validation, submission, and error handling.

**When to test**: Every form component.

#### Test Template

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<LoginForm onSubmit={onSubmit} />);

    // Fill out form
    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    // Submit
    await user.click(screen.getByRole('button', { name: /log in/i }));

    // Verify submission
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123'
      });
    });
  });

  it('shows validation errors for invalid input', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={vi.fn()} />);

    // Submit without filling
    await user.click(screen.getByRole('button', { name: /log in/i }));

    // Check for error messages
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('shows error for invalid email format', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.tab(); // Trigger blur validation

    expect(await screen.findByText(/invalid email/i)).toBeInTheDocument();
  });

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup();
    const slowSubmit = () => new Promise(resolve => setTimeout(resolve, 1000));

    render(<LoginForm onSubmit={slowSubmit} />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    const submitButton = screen.getByRole('button', { name: /log in/i });
    await user.click(submitButton);

    // Button should be disabled during submission
    expect(submitButton).toBeDisabled();
  });
});
```

**Edge Cases to Cover**:
- Empty submission
- Invalid formats (email, phone, URL)
- Min/max length violations
- Special characters
- Paste vs. type behavior
- Tab order and keyboard navigation
- Submit on Enter key

---

### 3. Conditional Rendering Testing

**Purpose**: Verify component shows/hides content based on state/props.

**When to test**: Components with conditional UI (loading, error, empty states).

#### Test Template

```typescript
import { render, screen } from '@testing-library/react';
import { UserProfile } from './UserProfile';

describe('UserProfile', () => {
  it('shows loading state while fetching', () => {
    render(<UserProfile userId="123" loading={true} />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('shows user data when loaded', () => {
    const user = { name: 'John Doe', email: 'john@example.com' };

    render(<UserProfile userId="123" user={user} loading={false} />);

    expect(screen.getByRole('heading', { name: /john doe/i })).toBeInTheDocument();
    expect(screen.getByText(/john@example.com/i)).toBeInTheDocument();
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('shows error state when fetch fails', () => {
    render(<UserProfile userId="123" error="Failed to load user" loading={false} />);

    expect(screen.getByText(/failed to load user/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('shows empty state when no user data', () => {
    render(<UserProfile userId="123" user={null} loading={false} />);

    expect(screen.getByText(/no user found/i)).toBeInTheDocument();
  });
});
```

**States to Test**:
- Loading state
- Error state
- Empty state (no data)
- Success state (data present)
- Partial data state
- Disabled/read-only state

---

### 4. Accessibility Testing

**Purpose**: Verify component is usable with keyboard and screen readers.

**When to test**: Every user-facing component.

#### Test Template

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Modal } from './Modal';

expect.extend(toHaveNoViolations);

describe('Modal Accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <h2>Modal Title</h2>
        <p>Modal content</p>
      </Modal>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('focuses first focusable element when opened', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <h2>Modal Title</h2>
        <button>First Button</button>
        <button>Second Button</button>
      </Modal>
    );

    expect(screen.getByRole('button', { name: /first button/i })).toHaveFocus();
  });

  it('traps focus within modal', async () => {
    const user = userEvent.setup();
    render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <button>First</button>
        <button>Second</button>
        <button>Third</button>
      </Modal>
    );

    const first = screen.getByRole('button', { name: /first/i });
    const third = screen.getByRole('button', { name: /third/i });

    // Tab to last element
    await user.tab();
    await user.tab();
    expect(third).toHaveFocus();

    // Tab should cycle back to first
    await user.tab();
    expect(first).toHaveFocus();

    // Shift+Tab should go to last
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(third).toHaveFocus();
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={onClose}>
        <button>Close</button>
      </Modal>
    );

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('has proper ARIA attributes', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <h2 id="modal-title">Title</h2>
        <p id="modal-description">Description</p>
      </Modal>
    );

    const modal = screen.getByRole('dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
    expect(modal).toHaveAttribute('aria-describedby', 'modal-description');
  });
});
```

**Accessibility Checks**:
- Keyboard navigation works
- Focus management (trap, restore)
- ARIA attributes present
- Color contrast sufficient
- Screen reader text provided
- Error messages associated with inputs
- Semantic HTML used

---

## Hook Testing

### 5. Custom Hook Testing

**Purpose**: Verify custom hook logic in isolation.

**When to test**: Complex hooks with state management or side effects.

#### Test Template

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useUser } from './useUser';

describe('useUser', () => {
  it('fetches user data on mount', async () => {
    const { result } = renderHook(() => useUser('123'));

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);

    // Wait for data
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual({
      id: '123',
      name: 'John Doe'
    });
  });

  it('handles fetch errors', async () => {
    // Mock API to fail
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useUser('123'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
    expect(result.current.user).toBe(null);
  });

  it('refetches when user ID changes', async () => {
    const { result, rerender } = renderHook(
      ({ userId }) => useUser(userId),
      { initialProps: { userId: '123' } }
    );

    await waitFor(() => {
      expect(result.current.user?.id).toBe('123');
    });

    // Change user ID
    rerender({ userId: '456' });

    await waitFor(() => {
      expect(result.current.user?.id).toBe('456');
    });
  });
});
```

**Hook Testing Scenarios**:
- Initial state
- State updates
- Side effects (API calls, timers)
- Cleanup (unmount behavior)
- Dependency changes
- Error handling

---

## Integration Testing

### 6. Multi-Component Integration

**Purpose**: Verify components work together correctly.

**When to test**: Related components that form a feature.

#### Test Template

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { TodoApp } from './TodoApp';

describe('TodoApp Integration', () => {
  it('creates, completes, and deletes todo', async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    // Wait for initial todos to load
    expect(await screen.findByText(/buy milk/i)).toBeInTheDocument();

    // Create new todo
    const input = screen.getByPlaceholderText(/add todo/i);
    await user.type(input, 'New Task');
    await user.keyboard('{Enter}');

    // Verify new todo appears
    expect(await screen.findByText(/new task/i)).toBeInTheDocument();

    // Complete todo
    const checkbox = screen.getByRole('checkbox', { name: /new task/i });
    await user.click(checkbox);

    // Verify todo is marked complete
    await waitFor(() => {
      expect(checkbox).toBeChecked();
    });

    // Delete todo
    const deleteButton = screen.getByRole('button', { name: /delete new task/i });
    await user.click(deleteButton);

    // Verify todo is removed
    await waitFor(() => {
      expect(screen.queryByText(/new task/i)).not.toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    // Mock API error
    server.use(
      http.post('/api/todos', () => {
        return HttpResponse.error();
      })
    );

    const user = userEvent.setup();
    render(<TodoApp />);

    const input = screen.getByPlaceholderText(/add todo/i);
    await user.type(input, 'New Task');
    await user.keyboard('{Enter}');

    // Error message displayed
    expect(await screen.findByText(/failed to create todo/i)).toBeInTheDocument();

    // Todo not added to list
    expect(screen.queryByText(/new task/i)).not.toBeInTheDocument();
  });
});
```

**Integration Test Scenarios**:
- Full user workflows
- Component communication
- State management between components
- API integration with real/mocked responses
- Error propagation
- Loading states across components

---

## React 19 Feature Testing

### 7. useActionState Testing

**Purpose**: Test form actions with React 19's useActionState.

**When to test**: Forms using server actions or async state.

#### Test Template

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from './ContactForm';

describe('ContactForm with useActionState', () => {
  it('submits form and shows success message', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Hello world');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    // Button shows pending state
    expect(submitButton).toHaveTextContent(/sending/i);
    expect(submitButton).toBeDisabled();

    // Success message appears
    expect(await screen.findByText(/message sent/i)).toBeInTheDocument();

    // Form is reset
    expect(screen.getByLabelText(/name/i)).toHaveValue('');
  });

  it('shows error state on submission failure', async () => {
    const user = userEvent.setup();

    // Mock action to fail
    const failingAction = vi.fn().mockResolvedValue({
      error: 'Network error'
    });

    render(<ContactForm action={failingAction} />);

    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.click(screen.getByRole('button', { name: /submit/i }));

    // Error displayed
    expect(await screen.findByText(/network error/i)).toBeInTheDocument();

    // Form not reset
    expect(screen.getByLabelText(/name/i)).toHaveValue('John Doe');
  });
});
```

---

### 8. use() Hook Testing

**Purpose**: Test components using React 19's use() for promises/context.

**When to test**: Components suspending on promises.

#### Test Template

```typescript
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { UserProfile } from './UserProfile';

describe('UserProfile with use()', () => {
  it('suspends while promise resolves', async () => {
    const userPromise = new Promise(resolve => {
      setTimeout(() => resolve({ name: 'John Doe' }), 100);
    });

    render(
      <Suspense fallback={<div>Loading...</div>}>
        <UserProfile userPromise={userPromise} />
      </Suspense>
    );

    // Shows fallback initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Shows content after promise resolves
    expect(await screen.findByText(/john doe/i)).toBeInTheDocument();
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('handles rejected promises', async () => {
    const failedPromise = Promise.reject(new Error('Failed to load'));

    render(
      <ErrorBoundary fallback={<div>Error occurred</div>}>
        <Suspense fallback={<div>Loading...</div>}>
          <UserProfile userPromise={failedPromise} />
        </Suspense>
      </ErrorBoundary>
    );

    // Error boundary catches rejection
    expect(await screen.findByText(/error occurred/i)).toBeInTheDocument();
  });
});
```

---

## Test Gap Detection

### Common Missing Test Scenarios

#### Edge Cases Checklist

```typescript
// ❌ Often Missed:
describe('Component Edge Cases', () => {
  // Empty/null data
  it('handles empty array', () => {
    render(<List items={[]} />);
    expect(screen.getByText(/no items/i)).toBeInTheDocument();
  });

  it('handles null data', () => {
    render(<Profile user={null} />);
    expect(screen.getByText(/no user/i)).toBeInTheDocument();
  });

  // Boundary values
  it('handles maximum length input', async () => {
    const user = userEvent.setup();
    render(<Input maxLength={100} />);

    const longString = 'a'.repeat(100);
    await user.type(screen.getByRole('textbox'), longString + 'extra');

    // Should truncate to maxLength
    expect(screen.getByRole('textbox')).toHaveValue(longString);
  });

  // Race conditions
  it('handles rapid successive clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick} />);

    const button = screen.getByRole('button');

    // Click multiple times rapidly
    await user.tripleClick(button);

    // Should only trigger once if debounced
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  // Async timing
  it('cancels pending request on unmount', async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort');

    const { unmount } = render(<DataFetcher />);

    // Unmount before data loads
    unmount();

    expect(abortSpy).toHaveBeenCalled();
  });

  // Special characters
  it('handles special characters in input', async () => {
    const user = userEvent.setup();
    render(<SearchInput />);

    await user.type(screen.getByRole('textbox'), '<script>alert("xss")</script>');

    // Should escape or sanitize
    expect(screen.queryByText('alert')).not.toBeInTheDocument();
  });

  // Permissions/roles
  it('hides admin features for regular users', () => {
    render(<Dashboard user={{ role: 'user' }} />);

    expect(screen.queryByText(/admin panel/i)).not.toBeInTheDocument();
  });

  it('shows admin features for admin users', () => {
    render(<Dashboard user={{ role: 'admin' }} />);

    expect(screen.getByText(/admin panel/i)).toBeInTheDocument();
  });
});
```

---

## Mocking Strategies

### 9. API Mocking with MSW

**Purpose**: Mock API responses for consistent testing.

**Setup**:

```typescript
// src/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/users/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      name: 'John Doe',
      email: 'john@example.com'
    });
  }),

  http.post('/api/users', async ({ request }) => {
    const newUser = await request.json();
    return HttpResponse.json(
      { ...newUser, id: '123' },
      { status: 201 }
    );
  }),

  http.delete('/api/users/:id', () => {
    return new HttpResponse(null, { status: 204 });
  })
];

// src/mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

// src/setupTests.ts
import { server } from './mocks/server';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

**Usage in tests**:

```typescript
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';

it('handles 404 error', async () => {
  // Override default handler for this test
  server.use(
    http.get('/api/users/:id', () => {
      return new HttpResponse(null, { status: 404 });
    })
  );

  render(<UserProfile userId="999" />);

  expect(await screen.findByText(/user not found/i)).toBeInTheDocument();
});
```

---

### 10. Timer Mocking

**Purpose**: Test time-dependent code deterministically.

#### Test Template

```typescript
import { render, screen } from '@testing-library/react';
import { Countdown } from './Countdown';

describe('Countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down from initial value', () => {
    render(<Countdown startValue={10} />);

    expect(screen.getByText(/10/)).toBeInTheDocument();

    // Advance 1 second
    vi.advanceTimersByTime(1000);
    expect(screen.getByText(/9/)).toBeInTheDocument();

    // Advance to end
    vi.advanceTimersByTime(9000);
    expect(screen.getByText(/0/)).toBeInTheDocument();
    expect(screen.getByText(/time's up/i)).toBeInTheDocument();
  });

  it('stops countdown when unmounted', () => {
    const { unmount } = render(<Countdown startValue={10} />);

    vi.advanceTimersByTime(1000);
    expect(screen.getByText(/9/)).toBeInTheDocument();

    unmount();

    // Timer should be cleared - no error
    vi.advanceTimersByTime(10000);
  });
});
```

---

## Coverage Metrics Interpretation

### Understanding Coverage Numbers

```bash
# Run tests with coverage
npm test -- --coverage

# Output:
# Statements   : 85%
# Branches     : 72%
# Functions    : 90%
# Lines        : 84%
```

**What coverage means:**
- **Statements**: % of code statements executed
- **Branches**: % of if/else paths taken
- **Functions**: % of functions called
- **Lines**: % of code lines executed

**Good coverage targets:**
- Critical paths: 100%
- Components: 80-90%
- Utils/helpers: 90-100%
- Overall: 70-80% (quality > quantity)

**Coverage ≠ Quality:**
- 100% coverage doesn't mean bug-free
- Focus on meaningful tests, not coverage %
- Untested edge cases > covered happy paths

---

## Anti-Patterns to Avoid

### Testing Implementation Details

```typescript
// ❌ BAD - Testing internal state
it('sets loading state', () => {
  const { result } = renderHook(() => useData());
  expect(result.current.loading).toBe(true); // Implementation detail
});

// ✅ GOOD - Testing user-visible behavior
it('shows loading indicator', () => {
  render(<DataComponent />);
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

// ❌ BAD - Testing internal function calls
it('calls handleClick', async () => {
  const handleClickSpy = vi.spyOn(Component.prototype, 'handleClick');
  render(<Component />);

  await userEvent.click(screen.getByRole('button'));
  expect(handleClickSpy).toHaveBeenCalled(); // Who cares?
});

// ✅ GOOD - Testing outcome of clicking
it('increments counter when clicked', async () => {
  render(<Component />);

  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByText(/count: 1/i)).toBeInTheDocument();
});
```

### Over-Mocking

```typescript
// ❌ BAD - Mocking everything
it('renders user name', () => {
  const mockUseUser = vi.fn().mockReturnValue({ name: 'John' });
  vi.mock('./useUser', () => ({ useUser: mockUseUser }));

  render(<UserProfile userId="123" />);
  expect(screen.getByText('John')).toBeInTheDocument();
});
// Test passes even if component is broken!

// ✅ GOOD - Mock only external dependencies
it('renders user name', async () => {
  // Mock API, not hooks
  server.use(
    http.get('/api/users/123', () => {
      return HttpResponse.json({ name: 'John' });
    })
  );

  render(<UserProfile userId="123" />);
  expect(await screen.findByText('John')).toBeInTheDocument();
});
```

---

## Quick Reference: Test Checklist

### For Every Component

- [ ] Renders without crashing
- [ ] Shows correct content with props
- [ ] Handles user interactions
- [ ] Shows loading state
- [ ] Shows error state
- [ ] Shows empty state
- [ ] Keyboard navigation works
- [ ] Has no accessibility violations
- [ ] Cleans up on unmount

### For Every Form

- [ ] Validates required fields
- [ ] Validates format (email, phone, etc)
- [ ] Shows validation errors
- [ ] Submits with valid data
- [ ] Handles submission errors
- [ ] Disables during submission
- [ ] Supports keyboard submission (Enter)
- [ ] Clears errors on field change

### For Every List

- [ ] Renders items correctly
- [ ] Handles empty list
- [ ] Handles large lists (if >100 items, virtualize)
- [ ] Handles item click/select
- [ ] Handles item delete
- [ ] Updates when data changes
- [ ] Maintains scroll position if needed

### For Every Async Component

- [ ] Shows loading state
- [ ] Shows success state
- [ ] Shows error state
- [ ] Retries on error (if applicable)
- [ ] Cancels request on unmount
- [ ] Handles race conditions
- [ ] Handles slow network
- [ ] Handles timeout
