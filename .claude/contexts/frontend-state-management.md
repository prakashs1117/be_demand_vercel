# Frontend State Management

State management patterns auto-detected from `package.json`. Applied per detected library.

> **Living document** — update as patterns evolve per project.

---

## Detection Logic

The `framework-detector` skill reads `package.json` and detects:

| Package | Detected as |
|---------|-------------|
| `zustand` | `zustand` |
| `@reduxjs/toolkit` | `redux-toolkit` |
| `@tanstack/react-query` | `tanstack-query` |
| Both tanstack + zustand | `hybrid` (server state + client state) |
| None | `none` (useState/useContext only) |

---

## Zustand Pattern

**File location**: `src/store/{domain}Store.ts`

```ts
// src/store/userStore.ts
import { create } from 'zustand'
import { User } from '@/types/User.types'

interface UserStore {
  user: User | null
  isLoading: boolean
  setUser: (user: User) => void
  clearUser: () => void
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isLoading: false,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}))
```

**Usage**: Import `useUserStore` directly in components — no Provider needed.

---

## Redux Toolkit Pattern

**File locations**:
- Slices: `src/store/{domain}Slice.ts`
- Root store: `src/store/index.ts`
- Typed hooks: `src/store/hooks.ts`

```ts
// src/store/userSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

export const fetchUser = createAsyncThunk('user/fetch', async (id: string) => {
  const res = await fetch(`/api/users/${id}`)
  return res.json()
})

const userSlice = createSlice({
  name: 'user',
  initialState: { data: null, status: 'idle' as const },
  reducers: {
    clearUser: (state) => { state.data = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => { state.status = 'loading' })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.data = action.payload
        state.status = 'success'
      })
  },
})
```

```ts
// src/store/hooks.ts — typed hooks to use everywhere
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from './index'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
```

---

## TanStack Query Pattern

**File locations**:
- Query keys: `src/services/{domain}Keys.ts`
- Query hooks: `src/hooks/use{Domain}.ts`
- Service calls: `src/services/{domain}Service.ts`

```ts
// src/services/userKeys.ts
export const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => ['users', id] as const,
}

// src/hooks/useUser.ts
import { useQuery } from '@tanstack/react-query'
import { userKeys } from '@/services/userKeys'
import { fetchUser } from '@/services/userService'

export function useUser(userId: string) {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => fetchUser(userId),
    enabled: !!userId,
  })
}
```

**Usage in component**:
```tsx
const { data, isLoading, isError, error } = useUser(userId)
```

---

## Hybrid Pattern (TanStack Query + Zustand)

**Rule**: Server/async state → TanStack Query. Client/UI state → Zustand.

```
src/
├── hooks/
│   ├── useUser.ts          # TanStack Query hook for server state
│   └── useDashboard.ts     # TanStack Query hook for dashboard data
└── store/
    ├── uiStore.ts          # Zustand: sidebar open, selected tab, modal state
    └── filterStore.ts      # Zustand: filter state, sort preferences
```

---

## useState / useContext (no lib)

For projects without a state lib — keep state local unless 3+ components need it:

```tsx
// Lift state only when 2+ siblings need it
// Use Context only for theme, auth, locale — not data fetching
// Prefer prop drilling up to 2 levels before reaching for Context
```
