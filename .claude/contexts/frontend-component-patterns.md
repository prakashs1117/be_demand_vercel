# Frontend Component Patterns

Atomic Design system for organizing React components. Applied to both Vite and Next.js projects.

> **Living document** — update examples as the project component library grows.

---

## Atomic Design Levels

### Atoms — smallest reusable UI units

No business logic. No API calls. Pure UI + props.

```
src/components/atoms/
├── Button/
├── Input/
├── Label/
├── Icon/
├── Badge/
├── Spinner/
├── Avatar/
└── Divider/
```

**Rules:**
- Single responsibility — does one thing
- Fully controlled via props
- No internal state beyond UI state (e.g., focus, hover)
- Accepts `className` for overrides

```tsx
export interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  onClick?: () => void
  children: React.ReactNode
}
```

---

### Molecules — atoms composed into functional units

May have local UI state. No API calls.

```
src/components/molecules/
├── FormField/      # Label + Input + error message
├── SearchBar/      # Input + Icon + clear button
├── Card/           # Container with header/body/footer
├── Modal/          # Overlay + content + close
├── Tooltip/        # Trigger + popover text
├── Pagination/     # Prev/Next + page numbers
└── DropdownMenu/   # Trigger + menu items
```

**Rules:**
- Composed of 2+ atoms
- Encapsulates interaction patterns (open/close, focus trap)
- Props interface describes the domain concept, not the UI parts

```tsx
export interface FormFieldProps {
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode  // the input atom goes here
}
```

---

### Organisms — complex, self-contained sections

May fetch data via hooks. Represents a section of the page.

```
src/components/organisms/
├── Header/         # Nav + logo + user menu
├── Sidebar/        # Navigation links + collapse
├── DataTable/      # Table + sorting + pagination + empty state
├── Form/           # FormFields + submit logic + validation
├── UserProfileCard/
└── DashboardMetrics/
```

**Rules:**
- May call `useXxx` hooks for data
- Handles loading, error, and empty states
- Does NOT call API services directly — uses hooks as interface
- One organism per file

---

### Templates — page-level layout wrappers

No data fetching. Structure only.

```
src/components/templates/
├── PageLayout/       # Header + main content + footer
├── DashboardLayout/  # Sidebar + content area
├── AuthLayout/       # Centered card layout
└── FullScreenLayout/ # No header/sidebar
```

**Rules:**
- Accepts `children` for slot-based composition
- Controls spacing, grid, responsive breakpoints
- No business logic

```tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  )
}
```

---

## Props Interface Naming

Always name props interface `{ComponentName}Props`:

```tsx
// ✅
export interface UserProfileCardProps { ... }
export interface DataTableProps<T> { ... }

// ❌
export interface Props { ... }
export interface IUserProfileCard { ... }
```

---

## When a Component Grows Too Large

Split when a component file exceeds ~150 lines or has 3+ distinct UI sections:

```
organisms/DataTable/
├── DataTable.tsx         # main component
├── DataTableRow.tsx      # row molecule
├── DataTableHeader.tsx   # header molecule
├── DataTableEmpty.tsx    # empty state atom
└── DataTable.types.ts    # shared types
```
