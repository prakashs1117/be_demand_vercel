---
name: framework-detector
description: Use when starting a JIRA task and need to detect the frontend framework, all installed libraries, and available npm scripts from the project's package.json. Run before generating a development plan or API mocks.
argument-hint: "<jira-id>"
allowed-tools: Read Bash Write
version: 2.0.0
---

# Framework Detector

Reads `package.json` to build a complete picture of the project's installed libraries, scripts, and configuration. This becomes the **single source of truth** for all development decisions — every skill, every phase, every line of code must use what is already installed.

**The rule: if a library is in package.json, use it. Never introduce a new library for a capability that already exists.**

---

## How to Invoke

Automatically called by `start-jira-task`. Can also run standalone:
```
"Run framework-detector for TPCTS-901"
```

---

## Steps

### 1. Read package.json

```bash
cat package.json
```

Read both `dependencies` and `devDependencies` in full.

Also read:
```bash
cat package-lock.json 2>/dev/null | head -5  # or yarn.lock / pnpm-lock.yaml
```
to confirm the package manager in use.

---

### 2. Detect Framework

| Condition | Result |
|-----------|--------|
| `"vite"` + `"react"` present | `vite-react` |
| `"next"` present | `nextjs` |
| Both present | `nextjs` (prefer Next.js) |
| Neither | Ask developer once: "Is this a Vite+React or Next.js project?" |

---

### 3. Detect and Catalog ALL Libraries by Category

Read every package in `dependencies` and `devDependencies`. Map them into these categories:

#### i18n / Localization
| Package | Usage rule |
|---------|-----------|
| `react-intl` | Use `<FormattedMessage>`, `useIntl()`, `intl.formatMessage()` — never `t()` from react-i18next |
| `react-i18next` / `i18next` | Use `useTranslation()`, `t('key')` |
| `@lingui/react` | Use `<Trans>`, `useLingui()` |
| `next-intl` | Use `useTranslations()`, `getTranslations()` |
| `next-i18next` | Use `useTranslation()` with Next.js |
| *(none)* | Flag: no i18n library installed — raise this before starting UI work |

#### Styling / CSS
| Package | Usage rule |
|---------|-----------|
| `tailwindcss` | Use Tailwind utility classes exclusively. No inline styles, no CSS modules unless already present |
| `styled-components` | Use `styled.div`, `css` template literals |
| `@emotion/react` | Use `css` prop or `styled` |
| `sass` / `scss` | Use `.scss` files |
| `postcss` | Already wired — don't re-configure |
| *(none)* | Use plain CSS modules |

#### UI Component Library
| Package | Usage rule |
|---------|-----------|
| `@shadcn/ui` / `shadcn` | Use shadcn components from `src/components/ui/` |
| `@radix-ui/*` | Use Radix primitives as base — do not build from scratch |
| `@headlessui/react` | Use Headless UI for accessible dropdowns, dialogs, etc. |
| `antd` | Use Ant Design components — don't recreate what Ant provides |
| `@mui/material` | Use Material UI components |
| `react-bootstrap` | Use Bootstrap components |
| *(none)* | Build custom Atomic Design components |

#### Icons
| Package | Usage rule |
|---------|-----------|
| `lucide-react` | Import from `lucide-react` — no inline SVGs |
| `@heroicons/react` | Import from `@heroicons/react/24/outline` or `/solid` |
| `react-icons` | Import from `react-icons/{pack}` |
| `@phosphor-icons/react` | Import from `@phosphor-icons/react` |
| *(none)* | Use SVG files from `src/assets/icons/` |

#### State Management
| Package | Usage rule |
|---------|-----------|
| `zustand` | `create()` store in `src/store/{domain}Store.ts` |
| `@reduxjs/toolkit` | Slices in `src/store/{domain}Slice.ts` |
| `@tanstack/react-query` / `react-query` | `useQuery`, `useMutation` — query keys in `src/services/{domain}Keys.ts` |
| `jotai` | Atoms in `src/store/{domain}Atoms.ts` |
| `recoil` | Atoms/selectors in `src/store/` |
| `valtio` | Proxy stores in `src/store/` |
| *(none)* | `useState` / `useContext` only |

#### Forms
| Package | Usage rule |
|---------|-----------|
| `react-hook-form` | Use `useForm()`, `Controller`, `FormProvider` — never manage form state manually |
| `formik` | Use `<Formik>`, `useFormik()` — never manual form state |
| `zod` | Use for schema validation with react-hook-form (`zodResolver`) |
| `yup` | Use for schema validation with formik (`yupResolver`) |
| `valibot` | Use for schema validation |

#### Routing
| Package | Usage rule |
|---------|-----------|
| `react-router-dom` | `createBrowserRouter`, `useNavigate`, `useParams`, `<Link>` |
| `@tanstack/react-router` | Use TanStack Router APIs — not react-router |
| `wouter` | Use `useRoute`, `useLocation` from wouter |
| *(Next.js)* | Use `next/link`, `next/navigation` — never react-router |

#### HTTP / Data Fetching
| Package | Usage rule |
|---------|-----------|
| `axios` | Use `axios.get/post` — configure base instance in `src/services/apiClient.ts` |
| `ky` | Use `ky.get/post` |
| `swr` | Use `useSWR` for data fetching |
| *(none)* | Use native `fetch` |

#### Date/Time
| Package | Usage rule |
|---------|-----------|
| `date-fns` | Use `format`, `parseISO`, `differenceInDays` etc. — never `new Date().toLocaleDateString()` directly |
| `dayjs` | Use `dayjs()` — never moment.js |
| `luxon` | Use `DateTime.fromISO()` etc. |

#### Testing
| Package | Usage rule |
|---------|-----------|
| `vitest` | Use for unit tests in Vite projects |
| `jest` | Use for unit tests in Next.js / CRA projects |
| `@testing-library/react` | Use `render`, `screen`, `fireEvent`, `userEvent` — no Enzyme |
| `@testing-library/user-event` | Prefer `userEvent` over `fireEvent` for interactions |
| `playwright` | Use for e2e tests |
| `cypress` | Use for e2e tests |
| `msw` | Use Mock Service Worker for API mocking in tests |

#### Animation
| Package | Usage rule |
|---------|-----------|
| `framer-motion` | Use `motion.div`, `AnimatePresence` — no raw CSS transitions for complex animations |
| `@react-spring/web` | Use springs API |
| `gsap` | Use GSAP for complex timelines |

#### Utilities
| Package | Usage rule |
|---------|-----------|
| `clsx` / `classnames` | Use for conditional class names — no string concatenation |
| `tailwind-merge` / `twMerge` | Use with `clsx` for Tailwind class merging |
| `lodash` / `lodash-es` | Use lodash utilities — don't reimplement `debounce`, `groupBy`, etc. |
| `uuid` / `nanoid` | Use for ID generation — no `Math.random()` IDs |

---

### 4. Read npm Scripts

```bash
cat package.json | grep -A 50 '"scripts"'
```

Catalog all available scripts:

| Script | Purpose |
|--------|---------|
| `dev` / `start` | Local development server |
| `build` | Production build |
| `test` / `test:unit` | Unit test runner |
| `test:e2e` | End-to-end tests |
| `lint` / `lint:fix` | ESLint |
| `format` / `format:check` | Prettier |
| `type-check` | TypeScript type checking |
| `storybook` | Component development |
| `generate` / `codegen` | API type generation (GraphQL, OpenAPI) |

---

### 5. Save to package-context.json

Write to `.claude/memory/jira-tasks/{JIRA-ID}/package-context.json`:

```json
{
  "packageManager": "npm | yarn | pnpm",
  "framework": "vite-react | nextjs",
  "detectedLibraries": {
    "i18n": { "package": "react-intl", "apiStyle": "useIntl() / FormattedMessage" },
    "styling": { "package": "tailwindcss", "apiStyle": "utility classes" },
    "uiLibrary": { "package": "@radix-ui/*", "apiStyle": "Radix primitives" },
    "icons": { "package": "lucide-react", "apiStyle": "import { IconName } from 'lucide-react'" },
    "stateServer": { "package": "@tanstack/react-query", "apiStyle": "useQuery / useMutation" },
    "stateClient": { "package": "zustand", "apiStyle": "create() store" },
    "forms": { "package": "react-hook-form", "apiStyle": "useForm() / Controller" },
    "validation": { "package": "zod", "apiStyle": "z.schema + zodResolver" },
    "routing": { "package": "react-router-dom", "apiStyle": "createBrowserRouter / useNavigate" },
    "http": { "package": "axios", "apiStyle": "axios instance in src/services/apiClient.ts" },
    "dates": { "package": "date-fns", "apiStyle": "format / parseISO" },
    "testing": { "package": "vitest + @testing-library/react", "apiStyle": "render / screen / userEvent" },
    "classNames": { "package": "clsx + tailwind-merge", "apiStyle": "cn() utility" },
    "animation": null,
    "utils": ["lodash-es"]
  },
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "test": "vitest",
    "lint": "eslint src --ext ts,tsx",
    "format": "prettier --write src",
    "typeCheck": "tsc --noEmit"
  },
  "missingCritical": []
}
```

`missingCritical` — list any critical category with no package detected:
- `"i18n"` if no i18n library found → warn developer before starting UI
- `"testing"` if no test runner found

Also merge into `task.json`:
```json
{
  "framework": "vite-react",
  "stateLib": "zustand+tanstack-query",
  "cssLib": "tailwind"
}
```

---

### 6. Output Summary

```
🔍 Package Analysis Complete

   Framework      : vite-react
   Package manager: npm

   Libraries detected:
   ├── i18n        : react-intl          → useIntl() / <FormattedMessage>
   ├── Styling     : tailwindcss         → utility classes only
   ├── UI library  : @radix-ui/*         → Radix primitives as base
   ├── Icons       : lucide-react        → import { X } from 'lucide-react'
   ├── State       : zustand + tanstack-query → hybrid (server + client)
   ├── Forms       : react-hook-form     → useForm() + zodResolver
   ├── Validation  : zod                 → z.schema()
   ├── Routing     : react-router-dom    → createBrowserRouter
   ├── HTTP        : axios               → src/services/apiClient.ts
   ├── Dates       : date-fns            → format() / parseISO()
   ├── Testing     : vitest + RTL        → render / screen / userEvent
   └── Class names : clsx + twMerge      → cn() utility

   Scripts available:
   ├── npm run dev          → start dev server
   ├── npm run test         → run unit tests
   ├── npm run lint         → ESLint
   └── npm run type-check   → TypeScript check

   ⚠️  Warnings (0):
   None

✅ Saved to .claude/memory/jira-tasks/{JIRA-ID}/package-context.json
```

If `missingCritical` has items:
```
⚠️  WARNING: No i18n library detected.
   All UI strings must still be externalized — confirm approach before starting Phase 4.
```

---

## Error Handling

- **`package.json` not found**: Ask developer to run from the project root
- **Ambiguous detection**: Note in output, prefer asking once

## Context Files

After detection, the appropriate context files are referenced by subsequent skills:
- `.claude/contexts/frontend-quality-standards.md` — rules per detected library
- `.claude/contexts/vite-react-conventions.md` or `nextjs-conventions.md`
- `.claude/contexts/frontend-state-management.md`
