# Web Accessibility (a11y) Guidelines

Comprehensive guide for building accessible web applications following WCAG 2.1 standards.

## Why Accessibility Matters

- **Legal compliance**: Many jurisdictions require WCAG compliance
- **Inclusive design**: Makes your app usable by everyone
- **Better UX**: Accessible apps are often better for all users
- **SEO benefits**: Semantic HTML improves search rankings
- **Business value**: Expands your user base

## WCAG 2.1 Principles (POUR)

### Perceivable
Information must be presentable to users in ways they can perceive

### Operable
User interface components must be operable

### Understandable
Information and operation must be understandable

### Robust
Content must be robust enough for assistive technologies

## Semantic HTML

### Use Proper HTML Elements

```html
<!-- Good: Semantic HTML -->
<header>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/about">About</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h1>Article Title</h1>
    <p>Content here...</p>
  </article>
</main>

<footer>
  <p>&copy; 2025 Company Name</p>
</footer>

<!-- Bad: Non-semantic divs -->
<div class="header">
  <div class="nav">
    <div class="link">Home</div>
  </div>
</div>
```

### Heading Hierarchy

```html
<!-- Good: Logical heading structure -->
<h1>Main Page Title</h1>
<section>
  <h2>Section Title</h2>
  <h3>Subsection Title</h3>
  <p>Content...</p>
</section>

<!-- Bad: Skipping heading levels -->
<h1>Main Title</h1>
<h4>Subsection</h4> <!-- Skipped h2 and h3 -->
```

## ARIA Attributes

### Use ARIA When Semantic HTML Isn't Enough

```typescript
// Good: Button with accessible name
<button aria-label="Close dialog">
  <IconX />
</button>

// Good: Loading state
<div aria-live="polite" aria-busy={isLoading}>
  {isLoading ? 'Loading...' : 'Content loaded'}
</div>

// Good: Expanded/collapsed state
<button
  aria-expanded={isExpanded}
  aria-controls="content-panel"
  onClick={toggleExpand}
>
  Toggle Content
</button>
<div id="content-panel" hidden={!isExpanded}>
  Content here...
</div>

// Good: Current page indicator
<nav>
  <a href="/" aria-current="page">Home</a>
  <a href="/about">About</a>
</nav>
```

### ARIA Roles

```html
<!-- Good: Custom interactive elements -->
<div role="button" tabIndex={0} onClick={handleClick} onKeyDown={handleKeyDown}>
  Custom Button
</div>

<!-- Good: Alert messages -->
<div role="alert" aria-live="assertive">
  Error: Form submission failed
</div>

<!-- Good: Dialog/Modal -->
<div
  role="dialog"
  aria-labelledby="dialog-title"
  aria-describedby="dialog-description"
  aria-modal="true"
>
  <h2 id="dialog-title">Confirm Action</h2>
  <p id="dialog-description">Are you sure you want to proceed?</p>
</div>
```

### Common ARIA Attributes

```typescript
// aria-label: Accessible name
<button aria-label="Delete item">
  <TrashIcon />
</button>

// aria-labelledby: Reference to label element
<div role="region" aria-labelledby="section-title">
  <h2 id="section-title">Section Title</h2>
</div>

// aria-describedby: Additional description
<input
  type="text"
  aria-describedby="username-help"
/>
<span id="username-help">Must be 3-20 characters</span>

// aria-hidden: Hide from screen readers
<span aria-hidden="true">★</span>
<span className="sr-only">5 star rating</span>

// aria-disabled: Disabled state
<button aria-disabled={isDisabled} onClick={handleClick}>
  Submit
</button>
```

## Keyboard Navigation

### Make All Interactive Elements Keyboard Accessible

```typescript
// Good: Keyboard support for custom button
const CustomButton: React.FC<ButtonProps> = ({ onClick, children }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
};

// Good: Keyboard navigation in custom dropdown
const Dropdown: React.FC<DropdownProps> = ({ options, onSelect }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, options.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        onSelect(options[selectedIndex]);
        break;
      case 'Escape':
        e.preventDefault();
        // Close dropdown
        break;
    }
  };

  return (
    <div role="listbox" onKeyDown={handleKeyDown}>
      {options.map((option, index) => (
        <div
          key={option.id}
          role="option"
          aria-selected={index === selectedIndex}
          tabIndex={index === selectedIndex ? 0 : -1}
        >
          {option.label}
        </div>
      ))}
    </div>
  );
};
```

### Tab Order

```typescript
// Good: Logical tab order with tabIndex
<input type="text" tabIndex={1} />
<button tabIndex={2}>Submit</button>

// Good: Skip to main content link
<a href="#main-content" className="skip-link">
  Skip to main content
</a>
<nav>{/* navigation */}</nav>
<main id="main-content">{/* content */}</main>

// Bad: Positive tabIndex disrupts natural order
<button tabIndex={99}>Last</button>
<button tabIndex={1}>First</button>
```

## Focus Management

### Manage Focus Appropriately

```typescript
// Good: Focus trap in modal
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Save current focus
      previousFocus.current = document.activeElement as HTMLElement;

      // Move focus to modal
      modalRef.current?.focus();
    } else {
      // Restore previous focus
      previousFocus.current?.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
};

// Good: Focus management after deletion
const ItemList: React.FC = () => {
  const deleteItem = (index: number) => {
    // Delete item
    setItems(items => items.filter((_, i) => i !== index));

    // Focus next item or previous if last
    const nextIndex = index < items.length - 1 ? index : index - 1;
    // Focus element at nextIndex
  };
};
```

## Forms and Inputs

### Make Forms Accessible

```typescript
// Good: Properly labeled input
<div>
  <label htmlFor="email">Email Address</label>
  <input
    id="email"
    type="email"
    aria-required="true"
    aria-invalid={hasError}
    aria-describedby={hasError ? "email-error" : undefined}
  />
  {hasError && (
    <span id="email-error" role="alert">
      Please enter a valid email address
    </span>
  )}
</div>

// Good: Fieldset for radio groups
<fieldset>
  <legend>Select your subscription</legend>
  <label>
    <input type="radio" name="subscription" value="free" />
    Free
  </label>
  <label>
    <input type="radio" name="subscription" value="premium" />
    Premium
  </label>
</fieldset>

// Good: Error summary
const FormErrors: React.FC<{ errors: string[] }> = ({ errors }) => {
  if (errors.length === 0) return null;

  return (
    <div role="alert" aria-live="assertive">
      <h2>Please fix the following errors:</h2>
      <ul>
        {errors.map((error, i) => (
          <li key={i}>{error}</li>
        ))}
      </ul>
    </div>
  );
};
```

## Color and Contrast

### Ensure Sufficient Color Contrast

```css
/* Good: WCAG AA compliant (4.5:1 for normal text) */
.text {
  color: #333333; /* Dark gray */
  background-color: #ffffff; /* White */
}

/* Good: WCAG AAA compliant (7:1 for normal text) */
.text-enhanced {
  color: #000000; /* Black */
  background-color: #ffffff; /* White */
}

/* Bad: Insufficient contrast */
.text-bad {
  color: #cccccc; /* Light gray */
  background-color: #ffffff; /* White */
}
```

### Don't Rely on Color Alone

```typescript
// Bad: Color-only indication
<span style={{ color: 'red' }}>Error</span>

// Good: Color + icon + text
<span style={{ color: 'red' }}>
  <ErrorIcon aria-hidden="true" />
  <span>Error: Invalid input</span>
</span>

// Good: Pattern in addition to color for charts
<div className="status-indicator">
  <span className="status-dot status-error" aria-label="Error" />
  <span>Connection failed</span>
</div>
```

## Images and Media

### Provide Alternative Text

```typescript
// Good: Descriptive alt text
<img
  src="/product.jpg"
  alt="Blue cotton t-shirt with round neck"
/>

// Good: Decorative images
<img
  src="/decorative-line.svg"
  alt=""
  role="presentation"
/>

// Good: Complex images with detailed description
<figure>
  <img
    src="/chart.png"
    alt="Sales chart"
    aria-describedby="chart-description"
  />
  <figcaption id="chart-description">
    Sales increased by 25% from January to March,
    with a peak in February.
  </figcaption>
</figure>

// Good: Icon buttons
<button aria-label="Search">
  <SearchIcon aria-hidden="true" />
</button>

// Good: Video with captions
<video controls>
  <source src="video.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="captions.vtt"
    srcLang="en"
    label="English"
  />
</video>
```

## Live Regions

### Announce Dynamic Content

```typescript
// Good: Polite announcement
<div aria-live="polite" aria-atomic="true">
  {message}
</div>

// Good: Assertive announcement for errors
<div aria-live="assertive" role="alert">
  {error}
</div>

// Good: Status updates
const StatusMessage: React.FC<{ status: string }> = ({ status }) => {
  return (
    <div role="status" aria-live="polite">
      Current status: {status}
    </div>
  );
};

// Good: Loading states
const LoadingIndicator: React.FC<{ isLoading: boolean }> = ({ isLoading }) => {
  return (
    <div aria-live="polite" aria-busy={isLoading}>
      {isLoading ? 'Loading content...' : 'Content loaded'}
    </div>
  );
};
```

## Screen Reader Only Content

### Provide Context for Screen Readers

```css
/* Good: Visually hidden but available to screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

```typescript
// Good: Additional context for screen readers
<button>
  <TrashIcon aria-hidden="true" />
  <span className="sr-only">Delete item</span>
</button>

// Good: Skip navigation link
<a href="#main-content" className="sr-only sr-only-focusable">
  Skip to main content
</a>
```

## Testing Accessibility

### Automated Testing

```typescript
// Use axe-core or similar tools
import { axe } from 'jest-axe';

test('should have no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing Checklist

- [ ] Test with keyboard only (no mouse)
- [ ] Test with screen reader (NVDA, JAWS, VoiceOver)
- [ ] Check color contrast (use tools like WebAIM Contrast Checker)
- [ ] Verify all interactive elements are focusable
- [ ] Check focus indicators are visible
- [ ] Verify heading structure is logical
- [ ] Test form validation and error messages
- [ ] Check all images have alt text
- [ ] Verify ARIA attributes are used correctly
- [ ] Test responsive design at different zoom levels (up to 200%)

## Common Mistakes to Avoid

### Don't Use Positive tabIndex

```html
<!-- Bad -->
<button tabIndex="10">Submit</button>

<!-- Good: Let browser handle tab order -->
<button>Submit</button>
```

### Don't Remove Focus Outlines

```css
/* Bad */
button:focus {
  outline: none;
}

/* Good: Custom focus indicator */
button:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

/* Good: Focus-visible for mouse vs keyboard */
button:focus-visible {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}
```

### Don't Misuse ARIA

```html
<!-- Bad: Redundant ARIA -->
<button role="button">Click me</button>

<!-- Good: Native button -->
<button>Click me</button>

<!-- Bad: Incorrect role -->
<div role="button">Click me</div>

<!-- Good: Use native button -->
<button>Click me</button>
```

## Key Takeaways

1. **Use semantic HTML** elements (nav, main, article, etc.)
2. **Provide text alternatives** for images and icons
3. **Ensure keyboard accessibility** for all interactive elements
4. **Manage focus** appropriately (modals, deletions, etc.)
5. **Use ARIA** when semantic HTML isn't sufficient
6. **Maintain color contrast** ratios (4.5:1 minimum)
7. **Don't rely on color alone** for information
8. **Label all form inputs** properly
9. **Announce dynamic content** with live regions
10. **Test with assistive technologies** and keyboard only
