# Frontend Integration Guide — Vite React Application

This document covers everything the frontend team needs to integrate authentication and authorization with the backend API.

---

## Table of Contents

1. [Base URL & Environment](#base-url--environment)
2. [Role Definitions](#role-definitions)
3. [Authentication APIs](#authentication-apis)
   - [Register](#1-register)
   - [Login](#2-login)
   - [Get Current User](#3-get-current-user)
   - [Refresh Token](#4-refresh-token)
   - [Logout](#5-logout)
   - [Forgot Password](#6-forgot-password)
   - [Reset Password](#7-reset-password)
   - [Verify Email](#8-verify-email)
4. [Authorization](#authorization)
5. [Error Reference](#error-reference)
6. [React Vite Implementation Guide](#react-vite-implementation-guide)
   - [Stack](#stack)
   - [Project Structure](#project-structure)
   - [Setup & Installation](#setup--installation)
   - [TypeScript Types](#typescript-types)
   - [Axios Instance with Auto-Refresh](#axios-instance-with-auto-refresh)
   - [Auth API Layer](#auth-api-layer)
   - [Zustand Auth Store](#zustand-auth-store)
   - [Routing with Role Guards](#routing-with-role-guards)
   - [Dashboard Routing by Role](#dashboard-routing-by-role)
   - [usePermissions Hook](#usepermissions-hook)
   - [Environment Variables](#environment-variables)

---

## Base URL & Environment

| Environment | Base URL |
|---|---|
| Development | `http://localhost:4000/api/v1` |
| QA | `https://api-qa.merckgroup.com/api/v1` |
| Production | `https://api.merckgroup.com/api/v1` |

All API responses follow the same envelope structure:

```json
{
  "success": true | false,
  "message": "Human-readable message",
  "data": { }
}
```

---

## Role Definitions

| Role | Description | Typical Users |
|---|---|---|
| `super_admin` | Platform-level access, all tenants | Internal platform team only |
| `tenant_admin` | Organisation administrator | Hospital IT admin, org owner |
| `manager` | Department head, approves requests | Department managers |
| `clinician` | Medical staff with clinical access | Doctors, nurses |
| `employee` | General staff (default for `@merckgroup.com`) | Admin, HR, billing, clerks |
| `viewer` | Read-only access | Auditors, interns, external consultants |

### Domain-Based Role Assignment

When a user registers with a `tenantId`:

| Email Domain | Assigned Role |
|---|---|
| `@merckgroup.com` | `employee` |
| Any other domain | `viewer` |

When a user registers **without** a `tenantId` (creating a new org), they always become `tenant_admin`.

---

## Authentication APIs

### 1. Register

**`POST /auth/register`**

Creates a new user account. Sends a verification email automatically.

**Request Body:**

```json
{
  "firstName": "Prakash",
  "lastName": "Kumar",
  "email": "prakash@merckgroup.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "tenantId": "tenant_abc123"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `firstName` | string | Yes | Max 50 chars |
| `lastName` | string | Yes | Max 50 chars |
| `email` | string | Yes | Valid email format |
| `password` | string | Yes | Min 8 characters |
| `confirmPassword` | string | Yes | Must match `password` |
| `tenantId` | string | No | Omit when creating a new org |

**Success `201`:**

```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "email": "prakash@merckgroup.com",
      "firstName": "Prakash",
      "lastName": "Kumar",
      "role": "employee",
      "tenantId": "tenant_abc123",
      "isEmailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error `400` — Validation failure:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" },
    { "field": "password", "message": "Password must be at least 8 characters long" },
    { "field": "confirmPassword", "message": "Passwords must match" }
  ]
}
```

**Error `409` — Email already registered:**

```json
{
  "success": false,
  "message": "Email already registered"
}
```

---

### 2. Login

**`POST /auth/login`**

**Request Body:**

```json
{
  "email": "prakash@merckgroup.com",
  "password": "SecurePass123!"
}
```

**Success `200`:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "email": "prakash@merckgroup.com",
      "firstName": "Prakash",
      "lastName": "Kumar",
      "role": "employee",
      "tenantId": "tenant_abc123",
      "isEmailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error `401` — Wrong credentials:**

```json
{ "success": false, "message": "Invalid email or password" }
```

**Error `401` — Account locked (too many failed attempts):**

```json
{ "success": false, "message": "Account is temporarily locked due to multiple failed login attempts" }
```

**Error `401` — Deactivated account:**

```json
{ "success": false, "message": "Account is deactivated" }
```

---

### 3. Get Current User

**`GET /auth/me`**

Returns the currently authenticated user. Requires a valid access token.

**Headers:**

```
Authorization: Bearer <accessToken>
```

**Success `200`:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "email": "prakash@merckgroup.com",
      "firstName": "Prakash",
      "lastName": "Kumar",
      "role": "employee",
      "tenantId": "tenant_abc123",
      "isEmailVerified": true
    }
  }
}
```

**Error `401`:**

```json
{ "success": false, "message": "Not authenticated" }
```

---

### 4. Refresh Token

**`POST /auth/refresh`**

Gets a new access token. For web apps the refresh token is automatically sent via HTTP-only cookie — no body needed. Mobile apps must send it in the body.

**Request Body (mobile only):**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success `200`:**

```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error `401`:**

```json
{ "success": false, "message": "Invalid or expired refresh token" }
```

> Store the new `accessToken` and `refreshToken` from the response — both are rotated on each refresh.

---

### 5. Logout

**`POST /auth/logout`**

Invalidates the refresh token and clears the HTTP-only cookie.

**Request Body:** Empty for web (cookie is used). Mobile can pass `refreshToken` in body.

**Success `200`:**

```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### 6. Forgot Password

**`POST /auth/forgot-password`**

Sends a password reset email. Always returns `200` regardless of whether the email exists (prevents email enumeration).

**Request Body:**

```json
{
  "email": "prakash@merckgroup.com"
}
```

**Success `200`:**

```json
{
  "success": true,
  "message": "If the email exists, a password reset link has been sent"
}
```

---

### 7. Reset Password

**`POST /auth/reset-password`**

Resets the user's password using the token from the reset email. Token is valid for **1 hour**.

**Request Body:**

```json
{
  "token": "abc123def456...",
  "password": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

**Success `200`:**

```json
{
  "success": true,
  "message": "Password reset successful"
}
```

**Error `400`:**

```json
{ "success": false, "message": "Invalid or expired reset token" }
```

> After a successful reset, all existing sessions are invalidated. Redirect the user to login.

---

### 8. Verify Email

**`POST /auth/verify-email`**

Verifies the user's email address using the token from the verification email. Token is valid for **24 hours**.

**Request Body:**

```json
{
  "token": "abc123def456..."
}
```

**Success `200`:**

```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Error `400`:**

```json
{ "success": false, "message": "Invalid or expired verification token" }
```

---

## Authorization

### Token Strategy

| Token | Expiry | Storage | Usage |
|---|---|---|---|
| `accessToken` | 15 minutes | Memory / Zustand store | `Authorization: Bearer <token>` header |
| `refreshToken` | 7 days | HTTP-only cookie (web) / secure storage (mobile) | Sent automatically by browser or in request body |

### Protected Route Header

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Role Permission Matrix

| Action | viewer | employee | clinician | manager | tenant_admin | super_admin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| View own profile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Submit demand/request | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View clinical data | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Approve requests | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage team members | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage tenant settings | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Access all tenants | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## Error Reference

| HTTP Status | Meaning | Common Causes |
|---|---|---|
| `400` | Bad Request | Validation failed, invalid/expired token |
| `401` | Unauthorized | Missing/invalid/expired access token, wrong credentials |
| `403` | Forbidden | Valid token but insufficient role |
| `404` | Not Found | Resource does not exist |
| `409` | Conflict | Email already registered |
| `429` | Too Many Requests | Rate limit hit (auth: 5/15min, register: 3/hour) |
| `500` | Server Error | Unexpected backend failure |

### Rate Limits

| Endpoint | Limit |
|---|---|
| `POST /auth/login` | 5 requests per 15 minutes |
| `POST /auth/register` | 3 requests per hour |
| `POST /auth/forgot-password` | 3 requests per hour |
| All other API routes | 100 requests per 15 minutes |

---

## React Vite Implementation Guide

### Stack

| Package | Purpose |
|---|---|
| `vite` + `react` + `typescript` | Core framework |
| `react-router-dom` v6 | Client-side routing |
| `@tanstack/react-query` v5 | Server state, API calls, caching |
| `zustand` | Global auth state |
| `react-hook-form` + `zod` | Form validation |
| `axios` | HTTP client with interceptors |
| `tailwindcss` | Styling |
| `shadcn/ui` | Component library |

---

### Project Structure

```
src/
├── api/
│   ├── axios.ts                  ← Axios instance + auto-refresh interceptor
│   └── auth.api.ts               ← All auth API call functions
├── store/
│   └── auth.store.ts             ← Zustand: user, accessToken, isAuthenticated
├── hooks/
│   ├── useAuth.ts                ← Login/register/logout mutations
│   └── usePermissions.ts         ← Role-based permission helpers
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── ForgotPasswordForm.tsx
│   │   └── ResetPasswordForm.tsx
│   └── layout/
│       ├── Header.tsx            ← Add links per CLAUDE.md requirement
│       ├── ProtectedRoute.tsx    ← Redirects unauthenticated users
│       └── RoleGuard.tsx         ← Blocks access by role
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── ResetPasswordPage.tsx
│   │   └── VerifyEmailPage.tsx
│   ├── dashboard/
│   │   ├── DashboardRouter.tsx   ← Picks dashboard by role
│   │   ├── AdminDashboard.tsx
│   │   ├── ManagerDashboard.tsx
│   │   ├── EmployeeDashboard.tsx
│   │   └── ViewerDashboard.tsx
│   └── NotFoundPage.tsx
├── types/
│   └── auth.types.ts             ← TypeScript types matching API shapes
└── utils/
    └── token.ts                  ← Token storage helpers
```

---

### Setup & Installation

```bash
npm create vite@latest healthcare-frontend -- --template react-ts
cd healthcare-frontend

# Core dependencies
npm install axios @tanstack/react-query zustand
npm install react-router-dom
npm install react-hook-form zod @hookform/resolvers

# UI
npm install -D tailwindcss @tailwindcss/vite
npx shadcn@latest init
```

---

### TypeScript Types

**`src/types/auth.types.ts`**

```typescript
export type Role =
  | 'super_admin'
  | 'tenant_admin'
  | 'manager'
  | 'clinician'
  | 'employee'
  | 'viewer';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  tenantId: string | null;
  isEmailVerified: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface AuthData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  tenantId?: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}
```

---

### Axios Instance with Auto-Refresh

**`src/api/axios.ts`**

```typescript
import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // sends HTTP-only cookie automatically
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data.data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        failedQueue.forEach((p) => p.resolve(newToken));
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch {
        failedQueue.forEach((p) => p.reject(error));
        useAuthStore.getState().logout();
        window.location.href = '/login';
      } finally {
        isRefreshing = false;
        failedQueue = [];
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

---

### Auth API Layer

**`src/api/auth.api.ts`**

```typescript
import api from './axios';
import type { LoginPayload, RegisterPayload, ResetPasswordPayload } from '@/types/auth.types';

export const authApi = {
  register: (data: RegisterPayload) =>
    api.post('/auth/register', data),

  login: (data: LoginPayload) =>
    api.post('/auth/login', data),

  logout: () =>
    api.post('/auth/logout'),

  refresh: () =>
    api.post('/auth/refresh'),

  me: () =>
    api.get('/auth/me'),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (data: ResetPasswordPayload) =>
    api.post('/auth/reset-password', data),

  verifyEmail: (token: string) =>
    api.post('/auth/verify-email', { token }),
};
```

---

### Zustand Auth Store

**`src/store/auth.store.ts`**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/auth.types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true }),

      setAccessToken: (accessToken) =>
        set({ accessToken }),

      logout: () =>
        set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      // Only persist user and token — isAuthenticated is derived on rehydration
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
```

---

### Routing with Role Guards

**`src/components/layout/ProtectedRoute.tsx`**

```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
```

**`src/components/layout/RoleGuard.tsx`**

```typescript
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import type { Role } from '@/types/auth.types';

interface RoleGuardProps {
  roles: Role[];
  children: React.ReactNode;
}

export function RoleGuard({ roles, children }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
}
```

**`src/App.tsx`**

```typescript
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { RoleGuard } from '@/components/layout/RoleGuard';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login"           element={<LoginPage />} />
      <Route path="/register"        element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password"  element={<ResetPasswordPage />} />
      <Route path="/verify-email"    element={<VerifyEmailPage />} />

      {/* Protected — all authenticated users */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardRouter />} />

        {/* Manager + above */}
        <Route path="/approvals" element={
          <RoleGuard roles={['manager', 'tenant_admin', 'super_admin']}>
            <ApprovalsPage />
          </RoleGuard>
        } />

        {/* Tenant admin + super admin */}
        <Route path="/settings" element={
          <RoleGuard roles={['tenant_admin', 'super_admin']}>
            <SettingsPage />
          </RoleGuard>
        } />

        {/* Super admin only */}
        <Route path="/tenants" element={
          <RoleGuard roles={['super_admin']}>
            <TenantsPage />
          </RoleGuard>
        } />
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*"             element={<NotFoundPage />} />
    </Routes>
  );
}
```

---

### Dashboard Routing by Role

**`src/pages/dashboard/DashboardRouter.tsx`**

```typescript
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import AdminDashboard from './AdminDashboard';
import ManagerDashboard from './ManagerDashboard';
import EmployeeDashboard from './EmployeeDashboard';
import ViewerDashboard from './ViewerDashboard';

export default function DashboardRouter() {
  const role = useAuthStore((s) => s.user?.role);

  switch (role) {
    case 'super_admin':
    case 'tenant_admin':
      return <AdminDashboard />;
    case 'manager':
      return <ManagerDashboard />;
    case 'clinician':
    case 'employee':
      return <EmployeeDashboard />;
    case 'viewer':
      return <ViewerDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}
```

---

### usePermissions Hook

**`src/hooks/usePermissions.ts`**

```typescript
import { useAuthStore } from '@/store/auth.store';
import type { Role } from '@/types/auth.types';

const ROLE_HIERARCHY: Record<Role, number> = {
  viewer:       1,
  employee:     2,
  clinician:    3,
  manager:      4,
  tenant_admin: 5,
  super_admin:  6,
};

export function usePermissions() {
  const user = useAuthStore((s) => s.user);

  const hasRole = (role: Role): boolean =>
    user?.role === role;

  const hasMinRole = (min: Role): boolean =>
    user ? ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[min] : false;

  return {
    hasRole,
    hasMinRole,
    canSubmit:     () => hasMinRole('employee'),
    canApprove:    () => hasMinRole('manager'),
    canManageTeam: () => hasMinRole('manager'),
    canManageTenant: () => hasMinRole('tenant_admin'),
    isSuperAdmin:  () => hasRole('super_admin'),
  };
}
```

**Usage in any component:**

```typescript
const { canApprove, canManageTenant } = usePermissions();

return (
  <>
    {canApprove() && <ApproveButton />}
    {canManageTenant() && <SettingsLink />}
  </>
);
```

---

### Environment Variables

**`.env.development`**
```
VITE_API_URL=http://localhost:4000/api/v1
```

**`.env.qa`**
```
VITE_API_URL=https://api-qa.merckgroup.com/api/v1
```

**`.env.production`**
```
VITE_API_URL=https://api.merckgroup.com/api/v1
```

Access in code via `import.meta.env.VITE_API_URL`.

---

## Token Flow Summary

```
1. Login/Register
   → store accessToken in Zustand (memory)
   → refreshToken stored in HTTP-only cookie by server automatically

2. Every API request
   → Axios interceptor reads accessToken from Zustand
   → Adds Authorization: Bearer <token> header

3. accessToken expires (after 15 min)
   → Server returns 401
   → Axios interceptor calls POST /auth/refresh automatically
   → New accessToken stored in Zustand
   → Original request retried transparently

4. refreshToken expires (after 7 days)
   → Refresh call returns 401
   → User is logged out and redirected to /login

5. Logout
   → POST /auth/logout (server revokes refresh token, clears cookie)
   → Zustand store cleared
   → Redirect to /login
```
