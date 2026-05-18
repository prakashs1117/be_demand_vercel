# Vite + React Conventions

Project conventions for React applications built with Vite.

> **Living document** — update as project configuration evolves.

---

## Entry Points

```
{project-root}/
├── index.html              # Vite HTML entry
├── vite.config.ts          # Vite configuration
├── tsconfig.json
├── .env.local              # local env vars (gitignored)
├── .env.example            # committed env template
├── mock-data/              # API mocks (project root)
└── src/
    ├── main.tsx            # React app entry — mounts <App />
    ├── App.tsx             # Root component — router setup
    └── [see frontend-architecture.md for full src/ structure]
```

---

## Routing

Use `react-router-dom` v6+ with `createBrowserRouter`:

```tsx
// src/App.tsx
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { DashboardLayout } from '@/components/templates/DashboardLayout'
import { DashboardPage } from '@/pages/DashboardPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'users/:id', element: <UserProfilePage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
```

---

## Environment Variables

Prefix client-side vars with `VITE_`:

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:3001
VITE_USE_MOCKS=true
VITE_MOCK_SCENARIO=success
```

Access in code:
```ts
const apiUrl = import.meta.env.VITE_API_BASE_URL
```

**Never** access `process.env` in Vite — use `import.meta.env`.

---

## Path Aliases

Configure in `vite.config.ts` and `tsconfig.json`:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
```

```json
// tsconfig.json paths
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  }
}
```

Use `@/` alias everywhere — no relative `../../` imports beyond one level.

---

## API Proxy (Dev)

API calls to `/api/*` are proxied to the BE server via `vite.config.ts` `server.proxy`. No CORS issues in dev.

---

## Build Output

```bash
npm run build    # outputs to dist/
npm run preview  # serves dist/ locally to verify build
```

---

## Key Scripts (standard)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint src --ext ts,tsx"
  }
}
```
