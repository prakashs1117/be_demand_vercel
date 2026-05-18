# Next.js Conventions

Project conventions for Next.js applications using the App Router.

> **Living document** — update as project configuration evolves. App Router only — no Pages Router.

---

## Project Structure

```
{project-root}/
├── next.config.ts          # Next.js configuration
├── tsconfig.json
├── .env.local              # local env vars (gitignored)
├── .env.example            # committed env template
├── mock-data/              # API mocks (project root)
├── public/                 # static assets served at /
└── src/
    └── app/                # App Router root
        ├── layout.tsx      # Root layout (html + body)
        ├── page.tsx        # Home page /
        ├── loading.tsx     # Loading UI for /
        ├── error.tsx       # Error boundary for /
        ├── globals.css     # Global styles
        ├── api/            # API routes
        │   └── {route}/
        │       └── route.ts
        └── (routes)/       # Route groups (no URL segment)
            └── dashboard/
                ├── page.tsx
                ├── loading.tsx
                └── error.tsx
```

---

## Server vs Client Components

**Default is Server Component.** Only add `"use client"` when needed.

```tsx
// ✅ Server Component (default) — no directive needed
export default async function UserProfilePage({ params }: { params: { id: string } }) {
  const user = await fetchUser(params.id)  // direct async in server component
  return <UserProfileCard user={user} />
}

// ✅ Client Component — add directive when using hooks/interactivity
'use client'
import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>
}
```

**Add `"use client"` when the component uses:**
- `useState`, `useEffect`, `useRef`, `useContext`, or any hook
- Browser APIs (`window`, `document`, `localStorage`)
- Event handlers (`onClick`, `onChange`)
- Third-party client libraries

---

## App Router File Conventions

| File | Purpose |
|------|---------|
| `page.tsx` | Route UI — makes route publicly accessible |
| `layout.tsx` | Shared UI wrapping child routes |
| `loading.tsx` | Instant loading state (React Suspense) |
| `error.tsx` | Error boundary (`"use client"` required) |
| `not-found.tsx` | 404 UI |
| `route.ts` | API endpoint (no UI) |

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001   # client-accessible
DB_URL=postgres://...                            # server-only (no NEXT_PUBLIC_)
NEXT_PUBLIC_USE_MOCKS=true
```

- `NEXT_PUBLIC_` prefix → available in browser
- No prefix → server-side only (never sent to client)
- Access: `process.env.NEXT_PUBLIC_API_BASE_URL`

---

## API Routes

```ts
// src/app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getUserById(params.id)
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ status: 'success', data: user })
}
```

---

## Path Aliases

```ts
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  }
}
```

Use `@/` everywhere — no deep relative imports.

---

## Images and Links

```tsx
import Image from 'next/image'
import Link from 'next/link'

// Always use next/image for optimized images
<Image src="/logo.png" width={100} height={40} alt="Logo" />

// Always use next/link for internal navigation
<Link href="/dashboard">Dashboard</Link>
```

---

## Key Scripts (standard)

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```
