# Frontend API Mock Strategy

Convention for creating and using mock data during UI development before the real BE API is wired up.

> **Living document** — update as new endpoints are added per project.

---

## Location

Mock data lives at **project root**, not inside `src/`:

```
{project-root}/
└── mock-data/
    ├── README.md                   # auto-generated registry of all endpoints
    └── {endpoint-name}/
        ├── success.json            # happy path — full realistic data
        ├── empty.json              # no data state
        ├── error.json              # error state with code + message
        └── loading.json            # loading stub (skeleton structure)
```

**Why at root?** Easy to find, swap out, or delete without touching src/. Can be gitignored or committed separately.

---

## JSON Envelope — Consistent across all endpoints

Every mock file uses the same outer shape:

```json
// success.json — happy path
{
  "status": "success",
  "data": { /* realistic payload */ },
  "meta": { "total": 42, "page": 1, "pageSize": 20 }
}

// empty.json — no records / null state
{
  "status": "success",
  "data": [],
  "meta": { "total": 0, "page": 1, "pageSize": 20 },
  "_mockNote": "Empty state — no records found. Use to test empty UI states."
}

// error.json — API error
{
  "status": "error",
  "error": {
    "code": "NOT_FOUND",
    "message": "The requested resource was not found.",
    "details": null
  },
  "_mockNote": "Use to test error boundary and error message UI."
}

// loading.json — pre-resolved state
{
  "status": "loading",
  "data": null,
  "_mockNote": "Use to test skeleton/shimmer loading UI. Data not yet resolved."
}
```

**Note**: `_mockNote` fields are for developer reference only — strip before wiring to real API.

---

## Switching Scenarios in Dev

### Option 1 — Direct import (simplest)

```ts
// src/services/userService.ts
import successData from '../../mock-data/user-profile/success.json'
import emptyData from '../../mock-data/user-profile/empty.json'

const MOCK_SCENARIO = 'success' // change to 'empty' | 'error' | 'loading'

export async function fetchUserProfile(userId: string) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    return MOCK_SCENARIO === 'success' ? successData : emptyData
  }
  const res = await fetch(`/api/user/profile/${userId}`)
  return res.json()
}
```

### Option 2 — Env flag

```bash
# .env.local
VITE_USE_MOCKS=true
VITE_MOCK_SCENARIO=empty   # success | empty | error | loading
```

```ts
const scenario = import.meta.env.VITE_MOCK_SCENARIO ?? 'success'
const mockData = await import(`../../mock-data/user-profile/${scenario}.json`)
```

---

## Realistic Data Rules

When generating `success.json`:
- Use realistic names, dates, IDs — not `"string"` or `"value"`
- Arrays should have 3–5 items (enough to see pagination/list behavior)
- Dates in ISO 8601: `"2026-05-13T10:30:00Z"`
- IDs as strings: `"usr_abc123"`

---

## mock-data/README.md (auto-generated)

The `api-mock-setup` skill generates this file:

```markdown
# API Mock Data

| Endpoint | Path | Method | Scenarios | Component |
|----------|------|--------|-----------|-----------|
| user-profile | /api/user/profile | GET | success, empty, error, loading | UserProfileCard |
| dashboard-metrics | /api/dashboard/metrics | GET | success, empty, error, loading | DashboardMetrics |

**Swagger reference**: https://...
**API base URL**: https://...

## Usage
Import scenario files directly or use VITE_USE_MOCKS + VITE_MOCK_SCENARIO env flags.
```
