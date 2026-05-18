# Frontend Architecture

Reference for folder structure and naming conventions for all React/Vite and Next.js projects.

> **Living document** — update as project rules evolve. Not a rigid constraint.

---

## Folder Structure

```
src/
├── components/
│   ├── atoms/          # Smallest reusable units: Button, Input, Label, Icon, Badge, Spinner
│   ├── molecules/      # Composed of atoms: FormField, SearchBar, Card, Modal, Tooltip
│   ├── organisms/      # Complex sections: Header, Sidebar, DataTable, Form, Nav
│   └── templates/      # Page layouts: PageLayout, DashboardLayout, AuthLayout
├── pages/              # Vite: route-level components  |  Next.js: use app/ instead
├── hooks/              # Custom React hooks (one hook per file)
├── services/           # API call functions (one file per domain/resource)
├── store/              # State management (structure depends on detected lib)
├── types/              # Shared TypeScript interfaces and types
├── utils/              # Pure helper functions (no side effects)
└── assets/             # Static files: images, fonts, icons, svgs
```

### Next.js App Router addition

```
app/
├── (routes)/           # Route groups
├── api/                # API routes: app/api/{route}/route.ts
├── layout.tsx          # Root layout
├── page.tsx            # Home page
├── loading.tsx         # Loading UI
└── error.tsx           # Error boundary
```

---

## Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Component file | `PascalCase.tsx` | `UserProfile.tsx` |
| Hook file | `useCamelCase.ts` | `useUserData.ts` |
| Service file | `camelCaseService.ts` | `userService.ts` |
| Types file | `PascalCase.types.ts` | `User.types.ts` |
| Utility file | `camelCase.ts` | `formatDate.ts` |
| Store file | `camelCaseStore.ts` (Zustand) / `camelCaseSlice.ts` (RTK) | `userStore.ts` |
| Test file | `ComponentName.test.tsx` | `UserProfile.test.tsx` |
| Style module | `ComponentName.module.css` | `UserProfile.module.css` |

---

## Component File Structure

```tsx
// 1. Imports (external → internal → types → styles)
import React from 'react'
import { SomeType } from './Component.types'

// 2. Types/interfaces exported for consumers
export interface UserProfileProps {
  userId: string
  onUpdate?: (user: User) => void
}

// 3. Component (default export)
export default function UserProfile({ userId, onUpdate }: UserProfileProps) {
  // hooks first
  // derived state
  // handlers
  // render
}
```

---

## Index Exports

Each folder in `components/` can have an `index.ts` barrel file:

```ts
// src/components/atoms/index.ts
export { default as Button } from './Button/Button'
export { default as Input } from './Input/Input'
```

---

## Test Co-location

Tests live next to their component:

```
src/components/atoms/Button/
├── Button.tsx
├── Button.test.tsx
└── Button.types.ts
```
