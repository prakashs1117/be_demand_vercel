# Performance Profiling Guide

This reference provides systematic patterns for identifying and fixing performance issues in React applications. Focus on real problems with measurable impact, not premature optimization.

## Performance Philosophy

**When to optimize:**
- User-reported slowness
- Profiler shows actual bottleneck
- Bundle size impacts load time
- Measured performance regression

**When NOT to optimize:**
- "Feels like it might be slow"
- No measurement or user complaint
- Premature micro-optimizations
- Trading readability for unproven gains

## Bundle Size Analysis

### 1. Barrel File Imports

**Detection**: Imports from `index.ts` files or package roots in node_modules.

**Impact**: Entire module bundled even if using one function. Can add 10-100KB+ unnecessarily.

**Severity**: HIGH - Direct impact on initial load time.

#### Detection Pattern
```typescript
// RED FLAGS
import { debounce } from 'lodash'; // Imports ALL of lodash (~70KB)
import { Button } from '@/components'; // Imports all components
import * as Icons from 'lucide-react'; // Imports all icons

// Check bundle
import { kebabCase } from 'lodash';
// Webpack bundle includes: entire lodash library
```

#### Fix
```typescript
// Direct imports
import debounce from 'lodash/debounce'; // Only debounce (~2KB)
import Button from '@/components/Button'; // Only Button
import { Menu } from 'lucide-react'; // Tree-shakes properly

// Or use lodash-es for ESM tree-shaking
import { debounce } from 'lodash-es';
```

#### Measurement
```bash
# Before/after bundle analysis
npm run build -- --analyze
# Or with webpack-bundle-analyzer
npx webpack-bundle-analyzer build/stats.json
```

**Expected Impact**: 20-100KB reduction per large library fix.

---

### 2. Large Dependencies

**Detection**: Heavy libraries in dependencies that might have lighter alternatives.

**Impact**: Significant bundle size increase, slower page loads.

**Severity**: MEDIUM-HIGH depending on library size.

#### Common Offenders
```typescript
// Heavy libraries and lighter alternatives

// Moment.js (~70KB) → date-fns (~20KB) or day.js (~2KB)
import moment from 'moment';
// Replace with:
import { format, parseISO } from 'date-fns';
import dayjs from 'dayjs';

// Axios (~13KB) → fetch (native, 0KB)
import axios from 'axios';
// Replace with:
const response = await fetch('/api/data');

// Material-UI (~300KB) → Consider lighter alternatives
import { Button } from '@mui/material';
// Alternatives: Radix UI, Headless UI, custom components

// Chart.js (~200KB) → Recharts (~100KB) or lightweight-charts (~40KB)
import { Chart } from 'chart.js';
```

#### When to Replace
- **Replace** if library adds >50KB and simpler alternative exists
- **Keep** if deeply integrated or critical features depend on it
- **Lazy load** if only used in some routes/features

#### Fix Pattern
```typescript
// Before: moment.js everywhere
import moment from 'moment';

const formatted = moment(date).format('YYYY-MM-DD');
const relative = moment(date).fromNow();

// After: date-fns with tree-shaking
import { format, formatDistance } from 'date-fns';

const formatted = format(date, 'yyyy-MM-dd');
const relative = formatDistance(date, new Date(), { addSuffix: true });
```

**Expected Impact**: 30-250KB reduction per large library replacement.

---

### 3. Unused Imports and Dead Code

**Detection**: Imports or code that's never used.

**Impact**: Unnecessary bytes in bundle.

**Severity**: LOW-MEDIUM - Small individual impact but adds up.

#### Detection Tools
```bash
# ESLint catches unused imports
npm run lint

# Depcheck finds unused dependencies
npx depcheck

# Source-map-explorer shows what's in bundle
npm run build && npx source-map-explorer build/static/js/*.js
```

#### Fix Pattern
```typescript
// Before
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { format, parse, addDays, subDays } from 'date-fns';
import { debounce, throttle, memoize } from 'lodash';

function Component() {
  const [value, setValue] = useState('');
  // Only uses useState and format
  return <div>{format(new Date(), 'yyyy-MM-dd')}</div>;
}

// After - Remove unused imports
import { useState } from 'react';
import { format } from 'date-fns';

function Component() {
  const [value, setValue] = useState('');
  return <div>{format(new Date(), 'yyyy-MM-dd')}</div>;
}
```

**Expected Impact**: 1-10KB reduction through cleanup.

---

## Re-Render Detection

### 4. Unnecessary Re-renders

**Detection**: Component re-renders when props/state haven't actually changed.

**Impact**: Wasted CPU cycles, janky UI, slower interactions.

**Severity**: MEDIUM-HIGH if affecting user-facing interactions.

#### Detection Method
```typescript
// React DevTools Profiler
// 1. Open DevTools → Profiler tab
// 2. Click record
// 3. Perform action
// 4. Stop and analyze:
//    - "Why did this render?" shows trigger
//    - Flame graph shows render time
//    - Ranked view shows slowest components

// Or add console log
function Component(props) {
  console.log('Component rendered', props);
  // ...
}
```

#### Common Causes & Fixes

**Cause 1: Parent re-renders, child doesn't need to**
```typescript
// Before - Child re-renders every time parent does
function Parent() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      <ExpensiveChild data={staticData} /> {/* Re-renders unnecessarily */}
    </div>
  );
}

// Fix 1: React.memo
const ExpensiveChild = React.memo(function ExpensiveChild({ data }) {
  // Only re-renders if data changes
  return <div>{/* expensive rendering */}</div>;
});

// Fix 2: Move state down (better)
function Parent() {
  return (
    <div>
      <CountButton /> {/* State isolated here */}
      <ExpensiveChild data={staticData} /> {/* Never re-renders */}
    </div>
  );
}

function CountButton() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>;
}
```

**Cause 2: New object/array/function every render**
```typescript
// Before - New reference breaks memo
function Parent() {
  return <MemoChild config={{ theme: 'dark' }} />; // New object every render
}

const MemoChild = React.memo(Child); // Doesn't help!

// Fix - Stable reference
function Parent() {
  const config = useMemo(() => ({ theme: 'dark' }), []);
  return <MemoChild config={config} />;
}

// Or better - don't memo if not needed
function Parent() {
  return <Child config={{ theme: 'dark' }} />; // No memo, no problem
}
```

**Cause 3: Context changes trigger all consumers**
```typescript
// Before - All consumers re-render when any value changes
const AppContext = createContext();

function Provider({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');

  return (
    <AppContext.Provider value={{ user, setUser, theme, setTheme }}>
      {children}
    </AppContext.Provider>
  );
}

// Theme change causes user-only components to re-render!

// Fix - Split contexts
const UserContext = createContext();
const ThemeContext = createContext();

function Provider({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <ThemeContext.Provider value={{ theme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </UserContext.Provider>
  );
}

// Now user and theme consumers are independent
```

**Expected Impact**: 50-90% reduction in unnecessary renders.

---

### 5. Expensive Calculations in Render

**Detection**: Heavy computations in component body that run every render.

**Impact**: Slow renders, janky UI, poor responsiveness.

**Severity**: HIGH if calculation is >10ms.

#### Detection
```typescript
// React DevTools Profiler shows render time
// Or add timing
function Component({ data }) {
  console.time('calculate');
  const result = expensiveCalculation(data);
  console.timeEnd('calculate'); // If >10ms, optimize
  return <div>{result}</div>;
}
```

#### Fix Pattern
```typescript
// Before - Calculation every render
function DataGrid({ rows }) {
  // Runs every render, even if rows unchanged
  const sortedRows = rows.sort((a, b) => a.value - b.value);
  const filteredRows = sortedRows.filter(r => r.active);
  const processedRows = filteredRows.map(r => transformRow(r));

  return <div>{processedRows.map(r => <Row key={r.id} {...r} />)}</div>;
}

// After - Memoize calculation
function DataGrid({ rows }) {
  const processedRows = useMemo(() => {
    const sorted = rows.sort((a, b) => a.value - b.value);
    const filtered = sorted.filter(r => r.active);
    return filtered.map(r => transformRow(r));
  }, [rows]); // Only recalculates when rows change

  return <div>{processedRows.map(r => <Row key={r.id} {...r} />)}</div>;
}
```

**When to use useMemo:**
- Calculation takes >5-10ms (profile to confirm)
- Calculation runs frequently (many renders)
- Result is used in dependencies or passed to memo'd children

**When NOT to use useMemo:**
- Simple math or string operations
- Calculation is fast (<1ms)
- Component rarely renders

**Expected Impact**: 10-100ms faster renders for expensive calculations.

---

## Code Splitting & Lazy Loading

### 6. Route-Based Code Splitting

**Detection**: All routes loaded upfront in main bundle.

**Impact**: Large initial bundle, slow first load.

**Severity**: HIGH for apps with many routes.

#### Detection
```bash
# Check if route components are in main bundle
npm run build && ls -lh build/static/js/

# Should see multiple chunk files, not one giant main.js
# main.*.js ~100-200KB
# route1.*.js ~50KB
# route2.*.js ~30KB
```

#### Fix Pattern
```typescript
// Before - All routes in main bundle
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics'; // Heavy chart library

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/analytics" element={<Analytics />} /> {/* 200KB charts */}
    </Routes>
  );
}

// After - Lazy load routes
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Analytics = lazy(() => import('./pages/Analytics'));

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </Suspense>
  );
}
```

**Expected Impact**: Main bundle reduced by 30-70%, faster initial load.

---

### 7. Component-Level Lazy Loading

**Detection**: Heavy components loaded even when not used (modals, tabs, dropdowns).

**Impact**: Unnecessary code in initial bundle.

**Severity**: MEDIUM - Less critical than route splitting but still valuable.

#### Fix Pattern
```typescript
// Before - Modal code loaded even when closed
import HeavyModal from './HeavyModal'; // Large form library, validation, etc

function Dashboard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      {isOpen && <HeavyModal onClose={() => setIsOpen(false)} />}
    </div>
  );
}

// After - Modal loaded only when opened
import { lazy, Suspense } from 'react';

const HeavyModal = lazy(() => import('./HeavyModal'));

function Dashboard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      {isOpen && (
        <Suspense fallback={<ModalSkeleton />}>
          <HeavyModal onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
```

**Good candidates for lazy loading:**
- Modals and dialogs
- Tab content (load on tab switch)
- Accordion panels
- Code editors (Monaco, CodeMirror)
- Rich text editors
- Chart/visualization libraries
- Map components

**Expected Impact**: 20-100KB per heavy component deferred.

---

## List Virtualization

### 8. Long Lists Without Virtualization

**Detection**: Rendering 100+ items in a list/table.

**Impact**: Slow initial render, janky scrolling, high memory usage.

**Severity**: HIGH for lists >100 items, CRITICAL for >1000 items.

#### Detection
```typescript
// Check if rendering many items at once
function DataTable({ rows }) {
  return (
    <table>
      {rows.map(row => <TableRow key={row.id} {...row} />)}
    </table>
  );
}

// If rows.length > 100, consider virtualization
// Profile shows slow render or scroll performance
```

#### Fix Pattern
```typescript
// Before - Renders all 10,000 rows
function DataTable({ rows }) {
  return (
    <div style={{ height: '600px', overflow: 'auto' }}>
      {rows.map(row => (
        <div key={row.id} style={{ height: '50px' }}>
          {row.name}
        </div>
      ))}
    </div>
  );
}

// After - Only renders visible rows (using react-window)
import { FixedSizeList } from 'react-window';

function DataTable({ rows }) {
  const Row = ({ index, style }) => (
    <div style={style}>{rows[index].name}</div>
  );

  return (
    <FixedSizeList
      height={600}
      itemCount={rows.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}

// For variable height rows, use VariableSizeList
// For grid layouts, use FixedSizeGrid
```

**Libraries:**
- `react-window` - Lightweight (7KB)
- `react-virtualized` - Feature-rich (30KB)
- `@tanstack/react-virtual` - Hooks-based (11KB)

**Expected Impact**:
- Initial render: 10-100x faster
- Memory: 90% reduction
- Smooth scrolling for any list size

---

## State Colocation

### 9. State Too Far From Usage

**Detection**: State defined at top level but only used by one descendant.

**Impact**: Unnecessary re-renders of intermediate components.

**Severity**: MEDIUM - More of a code smell, can cause perf issues in large trees.

#### Fix Pattern
```typescript
// Before - State causes entire subtree to re-render
function App() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <Layout>
      <Header />
      <Sidebar />
      <MainContent>
        <SearchResults query={searchQuery} onChange={setSearchQuery} />
      </MainContent>
    </Layout>
  );
}
// Header, Sidebar, Layout all re-render when searchQuery changes!

// After - State colocated with usage
function App() {
  return (
    <Layout>
      <Header />
      <Sidebar />
      <MainContent>
        <SearchResults />
      </MainContent>
    </Layout>
  );
}

function SearchResults() {
  const [searchQuery, setSearchQuery] = useState('');
  // State only here - Layout/Header/Sidebar unaffected
  return (
    <div>
      <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      {/* Results... */}
    </div>
  );
}
```

**Principle**: Keep state as low as possible in the component tree. Only lift when multiple components need it.

**Expected Impact**: Reduces re-render cascades through component tree.

---

## Image Optimization

### 10. Unoptimized Images

**Detection**: Large images loaded without optimization.

**Impact**: Slow page load, wasted bandwidth, poor mobile experience.

**Severity**: HIGH for image-heavy sites.

#### Detection
```bash
# Check image sizes in build
ls -lh public/images/

# Network tab shows image load times
# Look for images >100KB
```

#### Fix Pattern
```typescript
// Before - Large unoptimized image
<img src="/images/hero.jpg" alt="Hero" /> // 2MB JPG

// After - Multiple strategies

// 1. Next.js Image component (automatic optimization)
import Image from 'next/image';

<Image
  src="/images/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  quality={80}
  placeholder="blur"
/>

// 2. Responsive images with srcset
<img
  src="/images/hero-800.jpg"
  srcSet="
    /images/hero-400.jpg 400w,
    /images/hero-800.jpg 800w,
    /images/hero-1200.jpg 1200w
  "
  sizes="(max-width: 768px) 400px, (max-width: 1200px) 800px, 1200px"
  alt="Hero"
  loading="lazy"
/>

// 3. Modern formats (WebP, AVIF)
<picture>
  <source srcSet="/images/hero.avif" type="image/avif" />
  <source srcSet="/images/hero.webp" type="image/webp" />
  <img src="/images/hero.jpg" alt="Hero" loading="lazy" />
</picture>

// 4. Lazy loading
<img src="/images/below-fold.jpg" alt="..." loading="lazy" />
```

**Tools:**
- `sharp` (Node) - Image processing
- `squoosh` (Web) - Image compression
- `imagemin` - Build-time optimization

**Expected Impact**: 60-90% reduction in image bytes.

---

## Measurement & Monitoring

### Tools for Performance Analysis

#### 1. React DevTools Profiler
```
Open DevTools → Profiler tab
- Record interaction
- Flame graph shows component render times
- Ranked view shows slowest components
- "Why did this render?" shows trigger
```

#### 2. Bundle Analysis
```bash
# Webpack Bundle Analyzer
npm run build -- --analyze

# Or add to package.json
"analyze": "webpack-bundle-analyzer build/stats.json"

# Shows:
- Total bundle size
- Which packages take up space
- Duplicate dependencies
```

#### 3. Lighthouse
```
Open DevTools → Lighthouse tab
- Run audit
- Focus on:
  - First Contentful Paint (FCP) < 1.8s
  - Largest Contentful Paint (LCP) < 2.5s
  - Total Blocking Time (TBT) < 300ms
```

#### 4. Performance API
```typescript
// Measure specific operations
performance.mark('start-render');
// ... render logic
performance.mark('end-render');
performance.measure('render-time', 'start-render', 'end-render');

const measure = performance.getEntriesByName('render-time')[0];
console.log(`Render took ${measure.duration}ms`);
```

### Performance Budget

Set thresholds and fail builds if exceeded:

```javascript
// performance-budget.json
{
  "budgets": [
    {
      "resourceSizes": [
        { "resourceType": "script", "budget": 250 },
        { "resourceType": "total", "budget": 500 }
      ]
    }
  ]
}
```

---

## Quick Reference: When to Optimize

| Issue | Optimize When | Impact |
|-------|---------------|---------|
| Bundle size | Main bundle >300KB | High - affects load time |
| Re-renders | >50 renders/sec in Profiler | High - affects interactions |
| Expensive calc | Calculation >10ms | Medium - affects render time |
| Long lists | >100 items rendered | High - affects scroll perf |
| Large images | Images >100KB | High - affects load time |
| Route loading | Initial bundle >500KB | High - affects FCP/LCP |

## Anti-Patterns to Avoid

❌ **Don't**: Memoize everything "just in case"
✅ **Do**: Profile first, optimize bottlenecks

❌ **Don't**: Optimize before measuring
✅ **Do**: Measure, find bottleneck, optimize, measure again

❌ **Don't**: Trade readability for unproven perf gains
✅ **Do**: Keep code simple unless profiling proves optimization needed

❌ **Don't**: Assume bundle size from dev mode
✅ **Do**: Analyze production build with tools

❌ **Don't**: Optimize without user impact
✅ **Do**: Focus on user-facing performance metrics
