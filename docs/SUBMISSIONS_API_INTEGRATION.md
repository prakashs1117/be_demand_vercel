# Submissions API — Frontend Integration Guide

Complete reference for all `/api/v1/submissions` endpoints. Use this alongside `FRONTEND_AUTH_INTEGRATION.md` for the full picture.

---

## Table of Contents

1. [Quick Reference](#quick-reference)
2. [Base Setup](#base-setup)
3. [TypeScript Types](#typescript-types)
4. [API Endpoints](#api-endpoints)
   - [POST /submissions — Create Draft](#1-post-submissions--create-draft)
   - [GET /submissions — List Submissions](#2-get-submissions--list-submissions)
   - [GET /submissions/:id — Get Single Submission](#3-get-submissionsid--get-single-submission)
   - [PATCH /submissions/:id/step/:n — Save Step](#4-patch-submissionsidstepn--save-step)
   - [POST /submissions/:id/submit — Submit for Review](#5-post-submissionsidsubmit--submit-for-review)
   - [PATCH /submissions/:id/status — Change Status](#6-patch-submissionsidstatus--change-status)
   - [GET /submissions/review-queue — Review Queue](#7-get-submissionsreview-queue--review-queue)
   - [POST /submissions/:id/messages — Add Message](#8-post-submissionsidmessages--add-message)
   - [GET /submissions/:id/messages — Get Messages](#9-get-submissionsidmessages--get-messages)
5. [Wizard Step Payloads (Steps 0–8)](#wizard-step-payloads-steps-08)
6. [Status & Transition Rules](#status--transition-rules)
7. [Role Access Matrix](#role-access-matrix)
8. [Error Reference](#error-reference)
9. [React Integration Code](#react-integration-code)
   - [Submissions API Layer](#submissions-api-layer)
   - [TypeScript Types File](#typescript-types-file)
   - [React Query Hooks](#react-query-hooks)
   - [Wizard Step Hook](#wizard-step-hook)
   - [Example: Create & Navigate Wizard](#example-create--navigate-wizard)
   - [Example: Review Queue Page](#example-review-queue-page)
   - [Example: Status Action Buttons](#example-status-action-buttons)
   - [Example: Chat Messages](#example-chat-messages)
10. [Notification Side-Effects](#notification-side-effects)

---

## Quick Reference

| Method | Path | Who | Purpose |
|--------|------|-----|---------|
| `POST` | `/submissions` | All auth users | Create new draft |
| `GET` | `/submissions` | All auth users | List submissions (role-filtered) |
| `GET` | `/submissions/:id` | All auth users | Get single submission |
| `PATCH` | `/submissions/:id/step/:n` | Owner, admin | Save wizard step (0–8) |
| `POST` | `/submissions/:id/submit` | Owner only | Submit draft for review |
| `PATCH` | `/submissions/:id/status` | Role-gated | Change status (approve/reject/etc.) |
| `GET` | `/submissions/review-queue` | Manager, super_admin | All non-draft submissions by priority |
| `POST` | `/submissions/:id/messages` | All auth users | Add chat message |
| `GET` | `/submissions/:id/messages` | All auth users | Get chat messages |

**Base URL:** `http://localhost:4000/api/v1` (dev)

**All endpoints require:** `Authorization: Bearer <accessToken>`

---

## Base Setup

All responses follow this envelope:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { }
}
```

Error responses:

```json
{
  "success": false,
  "message": "What went wrong",
  "errors": [ { "field": "fieldName", "message": "reason" } ]
}
```

---

## TypeScript Types

```typescript
// src/types/submission.types.ts

export type SubmissionStatus =
  | 'Draft'
  | 'Under Review'
  | 'Awaiting Input'
  | 'Approved'
  | 'Rejected';

export type SubmissionPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface ChatMessage {
  id: string;
  author: string;
  role: string;           // Display role: "Requestor", "Approver", "Admin"
  text: string;
  time: string;           // Formatted: "May 15, 10:30 AM"
  self?: boolean;         // true if sent by the current user (messages endpoints only)
}

export interface TimelineEvent {
  id: string;
  actor: string;          // Full name of the person who took the action
  action: string;         // Human-readable: "Submitted for review", "Approved", etc.
  time: string;           // Formatted: "May 15, 10:30 AM"
  status: string;         // Status at the time of the event
}

export interface Collaborator {
  userId: string;
  name: string;
  role: string;
}

export interface Attachment {
  name: string;
  size: string;
}

export interface Submission {
  id: string;
  ref: string;            // Auto-generated, e.g. "DMD-0001"
  title: string;          // Mirrors appName after Step 0 is saved
  description: string;    // Mirrors problemStatement after Step 0 is saved
  status: SubmissionStatus;
  priority: SubmissionPriority;  // Capitalised: "Critical" | "High" | "Medium" | "Low"
  requestorId: string;
  requestorName: string;
  requestor: string;      // Alias for requestorName (denormalized for UI convenience)
  department: string;
  category: string;       // Mirrors first appType value
  currentStep: number;    // 0–9 (9 = all steps completed)
  completedSteps: number[];
  messages: ChatMessage[];
  timeline: TimelineEvent[];
  attachments: Attachment[];
  collaborators: Collaborator[];
  createdAt: string;      // "YYYY-MM-DD"
  updatedAt: string;      // "YYYY-MM-DD"

  // Step 0 — Business Context
  appName: string;
  sponsorName: string;
  contactEmail: string;
  problemStatement: string;
  businessBenefits: string;
  hasInitiative: boolean;
  initiativeName: string;

  // Step 1 — App Type
  appType: string[];
  mobilePlatforms: string[];
  accessType: string;
  domainType: string;
  replacesExisting: boolean;
  existingAppName: string;

  // Step 2 — Collaborators (array field)

  // Step 3 — Audience
  userGroups: string[];
  userCount: string;
  geography: string;
  techLevel: string;
  hasAccessibility: boolean;
  isMultilingual: boolean;

  // Step 4 — Features
  features: string[];
  hasDashboard: boolean;
  hasReporting: boolean;
  hasNotifications: boolean;
  notificationTypes: string[];
  hasFileUpload: boolean;
  hasPayments: boolean;
  hasWorkflow: boolean;
  hasOffline: boolean;
  hasRealtime: boolean;
  otherRequirements: string;

  // Step 5 — Migration
  hasExistingApp: boolean;
  existingApps: string;
  currentLimitations: string;
  needsMigration: boolean;
  migrationDataTypes: string[];
  dataVolume: string;
  hasContinuingIntegrations: boolean;

  // Step 6 — Security
  dataSensitivity: string;
  sensitiveDataTypes: string[];
  complianceRequirements: string[];
  authRequirements: string[];
  accessControl: string[];
  requiresAuditLog: boolean;
  requiresEncryption: boolean;
  requiresPenTest: boolean;
  dataResidency: string;

  // Step 7 — Design
  followBranding: boolean;
  designStyle: string;
  layoutPreference: string;
  isResponsive: boolean;
  isMobileFirst: boolean;
  uiComponents: string[];
  designNotes: string;

  // Step 8 — Integration
  hasIntegrations: boolean;
  integrationDetails: string;
  needsEmail: boolean;
  needsSMS: boolean;
  needsCRM: boolean;
  needsERP: boolean;
  apiConstraints: string;
}

export interface SubmissionListResponse {
  submissions: Submission[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ListSubmissionsParams {
  status?: SubmissionStatus;
  priority?: 'critical' | 'high' | 'medium' | 'low';
  department?: string;
  search?: string;
  page?: number;
  limit?: number;
}
```

---

## API Endpoints

### 1. `POST /submissions` — Create Draft

Creates an empty draft with an auto-generated reference number (e.g. `DMD-0001`). Call this immediately when the user clicks "New Submission" — before showing the wizard.

**Auth:** Any authenticated user

**Request Body:** None (empty `{}` or no body)

**Success `201`:**

```json
{
  "success": true,
  "message": "Draft created",
  "data": {
    "submission": {
      "id": "683645b2f3e1a40012abc001",
      "ref": "DMD-0001",
      "title": "",
      "description": "",
      "status": "Draft",
      "priority": "Medium",
      "requestorId": "683645b2f3e1a40012abc999",
      "requestorName": "Prakash Kumar",
      "requestor": "Prakash Kumar",
      "department": "",
      "category": "",
      "currentStep": 0,
      "completedSteps": [],
      "messages": [],
      "timeline": [
        {
          "id": "683645b2f3e1a40012abc002",
          "actor": "Prakash Kumar",
          "action": "Created submission",
          "time": "May 16, 10:30 AM",
          "status": "Draft"
        }
      ],
      "attachments": [],
      "collaborators": [],
      "createdAt": "2026-05-16",
      "updatedAt": "2026-05-16",
      "appName": "",
      "appType": [],
      "...": "all other step fields empty/default"
    }
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `401` | Not authenticated | Missing or expired token |

---

### 2. `GET /submissions` — List Submissions

Returns a paginated list. **Role behaviour:**
- `employee` / `clinician` → only their own submissions (all statuses)
- `manager` → all submissions **except** `Draft`
- `tenant_admin` / `super_admin` → all submissions

**Auth:** Any authenticated user

**Query Parameters:**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `status` | string | — | Filter: `Draft`, `Under Review`, `Awaiting Input`, `Approved`, `Rejected` |
| `priority` | string | — | Filter: `critical`, `high`, `medium`, `low` (lowercase) |
| `department` | string | — | Exact match on department field |
| `search` | string | — | Case-insensitive regex on `ref` and `title` |
| `page` | integer | `1` | Page number |
| `limit` | integer | `20` | Max `100` per page |

**Success `200`:**

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "submissions": [
      {
        "id": "683645b2f3e1a40012abc001",
        "ref": "DMD-0001",
        "title": "Customer Portal Modernization",
        "description": "Our teams currently lack real-time visibility...",
        "status": "Under Review",
        "priority": "High",
        "requestorName": "Prakash Kumar",
        "requestor": "Prakash Kumar",
        "department": "Engineering",
        "category": "web",
        "currentStep": 5,
        "completedSteps": [0, 1, 2, 3, 4],
        "messages": [],
        "timeline": [ /* ... */ ],
        "attachments": [],
        "createdAt": "2026-05-15",
        "updatedAt": "2026-05-16"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 42,
      "totalPages": 3
    }
  }
}
```

> **Note:** The list endpoint returns a partial projection — it does **not** include the individual step fields (appType, userGroups, etc.). Use `GET /submissions/:id` for the full object.

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `401` | Not authenticated | Missing or expired token |

---

### 3. `GET /submissions/:id` — Get Single Submission

Returns the **full** submission object including all step fields.

**Auth:** Any authenticated user; employees/clinicians can only access their own.

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId of the submission |

**Success `200`:**

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "submission": {
      "id": "683645b2f3e1a40012abc001",
      "ref": "DMD-0001",
      "title": "Customer Portal Modernization",
      "description": "Our teams currently lack real-time visibility into supplier performance metrics.",
      "status": "Draft",
      "priority": "High",
      "requestorId": "683645b2f3e1a40012abc999",
      "requestorName": "Prakash Kumar",
      "requestor": "Prakash Kumar",
      "department": "Operations",
      "category": "web",
      "currentStep": 2,
      "completedSteps": [0, 1],
      "messages": [],
      "timeline": [
        {
          "id": "683645b2f3e1a40012abc002",
          "actor": "Prakash Kumar",
          "action": "Created submission",
          "time": "May 15, 05:10 PM",
          "status": "Draft"
        }
      ],
      "attachments": [],
      "collaborators": [
        { "userId": "683645b2f3e1a40012abc888", "name": "Jane Doe", "role": "Reviewer" }
      ],
      "createdAt": "2026-05-15",
      "updatedAt": "2026-05-16",

      "appName": "Customer Insights Dashboard",
      "sponsorName": "John Smith",
      "contactEmail": "john.smith@merckgroup.com",
      "problemStatement": "Our teams currently lack real-time visibility into supplier performance metrics.",
      "businessBenefits": "Improved decision speed and reduced manual reporting effort.",
      "hasInitiative": true,
      "initiativeName": "FY26 Digital Transformation",
      "priority": "High",

      "appType": ["web", "mobile"],
      "mobilePlatforms": ["ios"],
      "accessType": "internal",
      "domainType": "internal",
      "replacesExisting": false,
      "existingAppName": "",

      "userGroups": [],
      "userCount": "",
      "geography": "",
      "techLevel": "",
      "hasAccessibility": false,
      "isMultilingual": false,

      "features": [],
      "hasDashboard": false,
      "hasReporting": false,
      "hasNotifications": false,
      "notificationTypes": [],
      "hasFileUpload": false,
      "hasPayments": false,
      "hasWorkflow": false,
      "hasOffline": false,
      "hasRealtime": false,
      "otherRequirements": "",

      "hasExistingApp": false,
      "existingApps": "",
      "currentLimitations": "",
      "needsMigration": false,
      "migrationDataTypes": [],
      "dataVolume": "",
      "hasContinuingIntegrations": false,

      "dataSensitivity": "",
      "sensitiveDataTypes": [],
      "complianceRequirements": [],
      "authRequirements": [],
      "accessControl": [],
      "requiresAuditLog": false,
      "requiresEncryption": false,
      "requiresPenTest": false,
      "dataResidency": "",

      "followBranding": false,
      "designStyle": "",
      "layoutPreference": "",
      "isResponsive": true,
      "isMobileFirst": false,
      "uiComponents": [],
      "designNotes": "",

      "hasIntegrations": false,
      "integrationDetails": "",
      "needsEmail": false,
      "needsSMS": false,
      "needsCRM": false,
      "needsERP": false,
      "apiConstraints": ""
    }
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `401` | Not authenticated | Missing or expired token |
| `403` | Access denied | Employee trying to access another user's submission |
| `404` | Submission not found | Invalid or non-existent ID |

---

### 4. `PATCH /submissions/:id/step/:n` — Save Step

Saves form data for one step of the 9-step wizard. Only allowed on **Draft** submissions. Automatically tracks `currentStep` and `completedSteps`.

**Auth:** Submission owner, `tenant_admin`, or `super_admin`

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId |
| `n` | integer | Step number: `0` through `8` |

**Request Body:** Send only the fields for that step. Unknown fields are silently ignored. See [Wizard Step Payloads](#wizard-step-payloads-steps-08) for per-step schemas.

**Step behaviour:**
- `currentStep` advances to `step + 1` if the saved step ≥ current step
- `completedSteps` has the step number added (deduped)
- After saving Step 0, `title` = `appName` and `description` = `problemStatement`

**Success `200`:**

```json
{
  "success": true,
  "message": "Step 0 saved",
  "data": {
    "submission": { /* full submission object */ }
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `400` | Step must be a number between 0 and 8 | `n` out of range |
| `400` | Can only edit Draft submissions | Status is not `Draft` |
| `401` | Not authenticated | Missing or expired token |
| `403` | Access denied | Not the owner or admin |
| `404` | Submission not found | Invalid ID |

---

### 5. `POST /submissions/:id/submit` — Submit for Review

Transitions the submission from `Draft` → `Under Review`. Validates that `appName` and `problemStatement` are present. Automatically fans out notifications to all active managers.

**Auth:** Submission owner only

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId |

**Request Body:** None

**Success `200`:**

```json
{
  "success": true,
  "message": "Submission submitted for review",
  "data": {
    "submission": {
      "id": "683645b2f3e1a40012abc001",
      "status": "Under Review",
      "timeline": [
        { "action": "Created submission", "time": "May 15, 05:10 PM", "status": "Draft", "actor": "Prakash Kumar" },
        { "action": "Submitted for review", "time": "May 16, 09:00 AM", "status": "Under Review", "actor": "Prakash Kumar" }
      ]
    }
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `400` | Only Draft submissions can be submitted | Wrong current status |
| `400` | appName is required before submitting | Step 0 not saved |
| `400` | problemStatement is required before submitting | Step 0 not saved |
| `401` | Not authenticated | Missing or expired token |
| `403` | Only the owner can submit | Caller is not the requestor |
| `404` | Submission not found | Invalid ID |

---

### 6. `PATCH /submissions/:id/status` — Change Status

Role-gated status transitions. See [Status & Transition Rules](#status--transition-rules).

**Auth:** Role-gated (see table below)

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId |

**Request Body:**

```json
{
  "status": "Approved"
}
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `status` | string | Yes | `Under Review`, `Approved`, `Rejected`, `Awaiting Input` |

> Note: `Draft` is not a valid target via this endpoint. Use `POST /submit` to go to `Under Review`.

**Success `200`:**

```json
{
  "success": true,
  "message": "Status updated to Approved",
  "data": {
    "submission": {
      "status": "Approved",
      "timeline": [
        { "actor": "Jane Manager", "action": "Approved", "time": "May 16, 02:00 PM", "status": "Approved" }
      ]
    }
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `400` | status must be one of: ... | Invalid status value |
| `403` | Cannot change status of a Approved/Rejected submission | Terminal state |
| `403` | Transition from "X" to "Y" is not allowed | Invalid transition |
| `403` | Your role cannot perform this status transition | Insufficient role |
| `403` | Only the submission owner can perform this action | ownerOnly transition violated |
| `404` | Submission not found | Invalid ID |

---

### 7. `GET /submissions/review-queue` — Review Queue

Returns all non-Draft submissions sorted by priority weight (`critical` > `high` > `medium` > `low`), then by creation date descending.

**Auth:** `manager` or `super_admin` only

**Request Body:** None

**Success `200`:**

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "submissions": [
      {
        "id": "683645b2f3e1a40012abc001",
        "ref": "DMD-0003",
        "title": "Critical Infrastructure Upgrade",
        "status": "Under Review",
        "priority": "Critical",
        "requestorName": "Jane Doe",
        "department": "IT",
        "createdAt": "2026-05-14"
      },
      {
        "id": "683645b2f3e1a40012abc002",
        "ref": "DMD-0001",
        "title": "Customer Portal Modernization",
        "status": "Awaiting Input",
        "priority": "High",
        "requestorName": "Prakash Kumar",
        "department": "Engineering",
        "createdAt": "2026-05-15"
      }
    ]
  }
}
```

> Returns the same partial projection as `GET /submissions` (no individual step fields).

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `401` | Not authenticated | Missing or expired token |
| `403` | Forbidden | Role is not `manager` or `super_admin` |

---

### 8. `POST /submissions/:id/messages` — Add Message

Adds a chat message to the submission thread. If the submission is in `Awaiting Input` and the requestor sends a message, a timeline event is also added automatically.

**Auth:** Any authenticated user with access to the submission

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId |

**Request Body:**

```json
{
  "text": "Please clarify the expected user count for the pilot phase."
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `text` | string | Yes | Min 1 character |

**Success `201`:**

```json
{
  "success": true,
  "message": "Message added",
  "data": {
    "messages": [
      {
        "id": "683645b2f3e1a40012abc010",
        "author": "Jane Manager",
        "role": "Approver",
        "text": "Please clarify the expected user count for the pilot phase.",
        "time": "May 16, 03:15 PM",
        "self": true
      },
      {
        "id": "683645b2f3e1a40012abc011",
        "author": "Prakash Kumar",
        "role": "Requestor",
        "text": "We expect around 200 users in the pilot.",
        "time": "May 16, 03:45 PM",
        "self": false
      }
    ]
  }
}
```

> The response returns the **full updated messages array** with the `self` flag computed for the current user.

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `400` | Message text cannot be empty | Empty `text` field |
| `401` | Not authenticated | Missing or expired token |
| `404` | Submission not found | Invalid ID |

---

### 9. `GET /submissions/:id/messages` — Get Messages

Returns all chat messages for a submission. `self` flag marks messages sent by the current user.

**Auth:** Any authenticated user; employees/clinicians can only access their own submission's messages.

**Path Parameters:**

| Param | Type | Notes |
|-------|------|-------|
| `id` | string | MongoDB ObjectId |

**Success `200`:**

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "messages": [
      {
        "id": "683645b2f3e1a40012abc010",
        "author": "Jane Manager",
        "role": "Approver",
        "text": "Please clarify the expected user count for the pilot phase.",
        "time": "May 16, 03:15 PM",
        "self": false
      },
      {
        "id": "683645b2f3e1a40012abc011",
        "author": "Prakash Kumar",
        "role": "Requestor",
        "text": "We expect around 200 users in the pilot.",
        "time": "May 16, 03:45 PM",
        "self": true
      }
    ]
  }
}
```

**Errors:**

| Status | Message | Cause |
|--------|---------|-------|
| `401` | Not authenticated | Missing or expired token |
| `403` | Access denied | Employee accessing another user's submission |
| `404` | Submission not found | Invalid ID |

---

## Wizard Step Payloads (Steps 0–8)

Send only the fields that belong to that step. Extra fields are ignored. All fields are optional per request (save as draft on partial data).

### Step 0 — Business Context

```typescript
interface Step0Payload {
  appName: string;                   // Becomes submission title
  department:
    | 'Operations' | 'Finance' | 'HR' | 'IT'
    | 'Sales' | 'Marketing' | 'Customer Service'
    | 'R&D' | 'Legal & Compliance';
  sponsorName: string;
  contactEmail: string;              // Email format
  problemStatement: string;          // Min 100 chars recommended, becomes description
  businessBenefits: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  hasInitiative: boolean;
  initiativeName?: string;           // Only if hasInitiative is true
}
```

**Example:**
```json
{
  "appName": "Customer Insights Dashboard",
  "department": "Operations",
  "sponsorName": "John Smith",
  "contactEmail": "john.smith@merckgroup.com",
  "problemStatement": "Our teams currently lack real-time visibility into supplier performance metrics, forcing manual data aggregation that takes 2+ days per reporting cycle.",
  "businessBenefits": "Improved decision speed and reduced manual reporting effort by 80%.",
  "priority": "high",
  "hasInitiative": true,
  "initiativeName": "FY26 Digital Transformation"
}
```

---

### Step 1 — App Type

```typescript
interface Step1Payload {
  appType: Array<'web' | 'mobile' | 'desktop' | 'hybrid'>;
  mobilePlatforms?: Array<'ios' | 'android' | 'cross-platform'>;
  accessType: 'public' | 'customer' | 'internal' | 'hybrid-access';
  domainType: 'public' | 'internal' | 'both';
  replacesExisting: boolean;
  existingAppName?: string;
}
```

**Example:**
```json
{
  "appType": ["web", "mobile"],
  "mobilePlatforms": ["ios", "android"],
  "accessType": "internal",
  "domainType": "internal",
  "replacesExisting": false,
  "existingAppName": ""
}
```

---

### Step 2 — Collaborators

```typescript
interface Step2Payload {
  collaborators: Array<{
    userId: string;   // ID from GET /users search
    name: string;
    role: string;     // Free text, e.g. "Reviewer", "Stakeholder"
  }>;
}
```

**Example:**
```json
{
  "collaborators": [
    { "userId": "683645b2f3e1a40012abc888", "name": "Jane Doe", "role": "Reviewer" },
    { "userId": "683645b2f3e1a40012abc777", "name": "Bob Smith", "role": "Stakeholder" }
  ]
}
```

> Use `GET /users/search?q=jane` to look up user IDs for the collaborator picker.

---

### Step 3 — Audience

```typescript
interface Step3Payload {
  userGroups: Array<
    'customers' | 'employees' | 'management' | 'partners' | 'field-workers' | 'developers'
  >;
  userCount: 'under-50' | '50-500' | '500-5000' | '5000-50000' | '50000+';
  geography: 'single' | 'multiple-same-country' | 'multiple-same-region' | 'global';
  techLevel: 'non-technical' | 'moderate' | 'technical' | 'mixed';
  hasAccessibility: boolean;
  isMultilingual: boolean;
}
```

**Example:**
```json
{
  "userGroups": ["employees", "management"],
  "userCount": "50-500",
  "geography": "multiple-same-region",
  "techLevel": "moderate",
  "hasAccessibility": false,
  "isMultilingual": false
}
```

---

### Step 4 — Features

```typescript
interface Step4Payload {
  features: string[];
  hasDashboard: boolean;
  hasReporting: boolean;
  hasNotifications: boolean;
  notificationTypes?: Array<'email' | 'sms' | 'push' | 'in-app'>;
  hasFileUpload: boolean;
  hasPayments: boolean;
  hasWorkflow: boolean;
  hasOffline: boolean;
  hasRealtime: boolean;
  otherRequirements?: string;
}
```

**Example:**
```json
{
  "features": ["User Login", "Dashboard", "Report Export"],
  "hasDashboard": true,
  "hasReporting": true,
  "hasNotifications": true,
  "notificationTypes": ["email", "in-app"],
  "hasFileUpload": false,
  "hasPayments": false,
  "hasWorkflow": true,
  "hasOffline": false,
  "hasRealtime": false,
  "otherRequirements": ""
}
```

---

### Step 5 — Migration

```typescript
interface Step5Payload {
  hasExistingApp: boolean;
  existingApps?: string;
  currentLimitations?: string;
  needsMigration: boolean;
  migrationDataTypes?: Array<'users' | 'transactions' | 'products' | 'documents' | 'historical' | 'config'>;
  dataVolume?: 'under-1gb' | '1-10gb' | '10-100gb' | '100gb-1tb' | 'over-1tb';
  hasContinuingIntegrations: boolean;
}
```

**Example:**
```json
{
  "hasExistingApp": true,
  "existingApps": "Legacy Excel-based reporting tool",
  "currentLimitations": "Manual, error-prone, no real-time data",
  "needsMigration": true,
  "migrationDataTypes": ["historical", "users"],
  "dataVolume": "under-1gb",
  "hasContinuingIntegrations": false
}
```

---

### Step 6 — Security

```typescript
interface Step6Payload {
  dataSensitivity: 'public' | 'internal' | 'confidential' | 'restricted';
  sensitiveDataTypes: Array<'pii' | 'financial' | 'health' | 'hr' | 'ip' | 'behavioral' | 'none'>;
  complianceRequirements: Array<'gdpr' | 'hipaa' | 'sox' | 'pci-dss' | 'iso27001' | 'corporate' | 'none'>;
  authRequirements: Array<'sso' | 'mfa' | 'password' | 'social' | 'anonymous'>;
  accessControl: Array<'rbac' | 'department' | 'individual' | 'open'>;
  requiresAuditLog: boolean;
  requiresEncryption: boolean;
  requiresPenTest: boolean;
  dataResidency?: string;    // e.g. "eu", "us", "global"
}
```

**Example:**
```json
{
  "dataSensitivity": "internal",
  "sensitiveDataTypes": ["pii"],
  "complianceRequirements": ["gdpr", "corporate"],
  "authRequirements": ["sso", "mfa"],
  "accessControl": ["rbac"],
  "requiresAuditLog": true,
  "requiresEncryption": true,
  "requiresPenTest": false,
  "dataResidency": "eu"
}
```

---

### Step 7 — Design

```typescript
interface Step7Payload {
  followBranding: boolean;
  designStyle: 'minimal' | 'corporate' | 'modern' | 'friendly' | 'data-heavy' | 'no-preference';
  layoutPreference: 'single-column' | 'multi-column' | 'card-based' | 'full-width' | 'no-preference';
  isResponsive: boolean;
  isMobileFirst: boolean;
  uiComponents: Array<'charts' | 'maps' | 'calendar' | 'kanban' | 'tables' | 'forms' | 'gallery' | 'chat'>;
  designNotes?: string;
}
```

**Example:**
```json
{
  "followBranding": true,
  "designStyle": "corporate",
  "layoutPreference": "multi-column",
  "isResponsive": true,
  "isMobileFirst": false,
  "uiComponents": ["charts", "tables", "forms"],
  "designNotes": "Should align with Merck brand guidelines"
}
```

---

### Step 8 — Integration

```typescript
interface Step8Payload {
  hasIntegrations: boolean;
  integrationDetails?: string;
  needsEmail: boolean;
  needsSMS: boolean;
  needsCRM: boolean;
  needsERP: boolean;
  apiConstraints?: string;
}
```

**Example:**
```json
{
  "hasIntegrations": true,
  "integrationDetails": "SAP S/4 HANA via REST API, Salesforce CRM",
  "needsEmail": false,
  "needsSMS": false,
  "needsCRM": true,
  "needsERP": true,
  "apiConstraints": "Must use internal API gateway. No direct DB access."
}
```

---

## Status & Transition Rules

```
Draft ──────────────────────────────────► Under Review
                                              │
                              ┌───────────────┼───────────────┐
                              ▼               ▼               ▼
                           Approved       Rejected      Awaiting Input
                                                              │
                                                              ▼
                                                         Under Review
```

| From | To | Who can do it | Owner only? |
|------|-----|---------------|-------------|
| `Draft` | `Under Review` | employee, clinician, manager, tenant_admin, super_admin | Yes |
| `Under Review` | `Approved` | manager, super_admin | No |
| `Under Review` | `Rejected` | manager, super_admin | No |
| `Under Review` | `Awaiting Input` | manager, super_admin | No |
| `Awaiting Input` | `Under Review` | employee, clinician, manager, tenant_admin, super_admin | Yes |
| `Approved` | any | ❌ Not allowed | — |
| `Rejected` | any | ❌ Not allowed | — |

**Timeline action strings produced per transition:**

| Transition | Timeline Action |
|-----------|----------------|
| `Draft` → `Under Review` (via `/submit`) | `"Submitted for review"` |
| `Under Review` → `Approved` | `"Approved"` |
| `Under Review` → `Rejected` | `"Rejected"` |
| `Under Review` → `Awaiting Input` | `"Requested more information"` |
| `Awaiting Input` → `Under Review` | `"Responded to information request"` |

---

## Role Access Matrix

| Action | employee / clinician | manager | tenant_admin | super_admin |
|--------|:--------------------:|:-------:|:------------:|:-----------:|
| Create draft | ✅ | ✅ | ✅ | ✅ |
| View own submissions | ✅ | ✅ | ✅ | ✅ |
| View all submissions | ❌ (own only) | ✅ (non-Draft) | ✅ | ✅ |
| Save wizard step | Own only | Own only | ✅ (any) | ✅ (any) |
| Submit for review | Own only | Own only | Own only | Own only |
| Approve / Reject | ❌ | ✅ | ❌ | ✅ |
| Request more info | ❌ | ✅ | ❌ | ✅ |
| Respond to request | Own only | ✅ | Own only | Own only |
| View review queue | ❌ | ✅ | ❌ | ✅ |
| Add/view messages | ✅ (own only) | ✅ | ✅ | ✅ |

---

## Error Reference

| HTTP Status | Meaning | Common Causes |
|-------------|---------|---------------|
| `400` | Bad Request | Validation failure, invalid step number, bad status value, trying to edit non-Draft |
| `401` | Unauthorized | Missing or expired access token |
| `403` | Forbidden | Wrong role, not the owner, terminal status |
| `404` | Not Found | Submission ID does not exist |
| `429` | Too Many Requests | Rate limit (100 req/15 min for API routes) |
| `500` | Server Error | Unexpected backend failure |

---

## React Integration Code

### Submissions API Layer

**`src/api/submissions.api.ts`**

```typescript
import api from './axios'; // The configured axios instance from FRONTEND_AUTH_INTEGRATION.md
import type {
  Submission,
  SubmissionListResponse,
  ListSubmissionsParams,
  SubmissionStatus,
} from '@/types/submission.types';

export const submissionsApi = {
  // Create a new draft — call before opening the wizard
  create: () =>
    api.post<{ success: boolean; data: { submission: Submission } }>('/submissions'),

  // List submissions with optional filters
  list: (params?: ListSubmissionsParams) =>
    api.get<{ success: boolean; data: SubmissionListResponse }>('/submissions', { params }),

  // Get a single submission (full detail)
  getOne: (id: string) =>
    api.get<{ success: boolean; data: { submission: Submission } }>(`/submissions/${id}`),

  // Save a wizard step
  saveStep: (id: string, step: number, data: Record<string, unknown>) =>
    api.patch<{ success: boolean; data: { submission: Submission } }>(
      `/submissions/${id}/step/${step}`,
      data
    ),

  // Submit draft for review
  submit: (id: string) =>
    api.post<{ success: boolean; data: { submission: Submission } }>(
      `/submissions/${id}/submit`
    ),

  // Change status (approve / reject / request info / resubmit)
  changeStatus: (id: string, status: SubmissionStatus) =>
    api.patch<{ success: boolean; data: { submission: Submission } }>(
      `/submissions/${id}/status`,
      { status }
    ),

  // Get review queue (managers only)
  reviewQueue: () =>
    api.get<{ success: boolean; data: { submissions: Submission[] } }>(
      '/submissions/review-queue'
    ),

  // Messages
  addMessage: (id: string, text: string) =>
    api.post<{ success: boolean; data: { messages: import('@/types/submission.types').ChatMessage[] } }>(
      `/submissions/${id}/messages`,
      { text }
    ),

  getMessages: (id: string) =>
    api.get<{ success: boolean; data: { messages: import('@/types/submission.types').ChatMessage[] } }>(
      `/submissions/${id}/messages`
    ),
};
```

---

### TypeScript Types File

**`src/types/submission.types.ts`**

The complete type definitions are in the [TypeScript Types](#typescript-types) section above. Create this file with that content.

---

### React Query Hooks

**`src/hooks/useSubmissions.ts`**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { submissionsApi } from '@/api/submissions.api';
import type { ListSubmissionsParams, SubmissionStatus } from '@/types/submission.types';

// Query key factory
export const submissionKeys = {
  all: ['submissions'] as const,
  lists: () => [...submissionKeys.all, 'list'] as const,
  list: (params: ListSubmissionsParams) => [...submissionKeys.lists(), params] as const,
  details: () => [...submissionKeys.all, 'detail'] as const,
  detail: (id: string) => [...submissionKeys.details(), id] as const,
  messages: (id: string) => [...submissionKeys.detail(id), 'messages'] as const,
  reviewQueue: () => [...submissionKeys.all, 'review-queue'] as const,
};

// List submissions
export function useSubmissions(params?: ListSubmissionsParams) {
  return useQuery({
    queryKey: submissionKeys.list(params ?? {}),
    queryFn: async () => {
      const res = await submissionsApi.list(params);
      return res.data.data;
    },
  });
}

// Get single submission
export function useSubmission(id: string) {
  return useQuery({
    queryKey: submissionKeys.detail(id),
    queryFn: async () => {
      const res = await submissionsApi.getOne(id);
      return res.data.data.submission;
    },
    enabled: !!id,
  });
}

// Get messages
export function useSubmissionMessages(id: string) {
  return useQuery({
    queryKey: submissionKeys.messages(id),
    queryFn: async () => {
      const res = await submissionsApi.getMessages(id);
      return res.data.data.messages;
    },
    enabled: !!id,
  });
}

// Review queue
export function useReviewQueue() {
  return useQuery({
    queryKey: submissionKeys.reviewQueue(),
    queryFn: async () => {
      const res = await submissionsApi.reviewQueue();
      return res.data.data.submissions;
    },
  });
}

// Create draft mutation
export function useCreateSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => submissionsApi.create().then((r) => r.data.data.submission),
    onSuccess: () => qc.invalidateQueries({ queryKey: submissionKeys.lists() }),
  });
}

// Save step mutation
export function useSaveStep(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ step, data }: { step: number; data: Record<string, unknown> }) =>
      submissionsApi.saveStep(id, step, data).then((r) => r.data.data.submission),
    onSuccess: (submission) => {
      qc.setQueryData(submissionKeys.detail(id), submission);
    },
  });
}

// Submit for review mutation
export function useSubmitForReview(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => submissionsApi.submit(id).then((r) => r.data.data.submission),
    onSuccess: (submission) => {
      qc.setQueryData(submissionKeys.detail(id), submission);
      qc.invalidateQueries({ queryKey: submissionKeys.lists() });
    },
  });
}

// Change status mutation
export function useChangeStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: SubmissionStatus) =>
      submissionsApi.changeStatus(id, status).then((r) => r.data.data.submission),
    onSuccess: (submission) => {
      qc.setQueryData(submissionKeys.detail(id), submission);
      qc.invalidateQueries({ queryKey: submissionKeys.lists() });
      qc.invalidateQueries({ queryKey: submissionKeys.reviewQueue() });
    },
  });
}

// Add message mutation
export function useAddMessage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) =>
      submissionsApi.addMessage(id, text).then((r) => r.data.data.messages),
    onSuccess: (messages) => {
      qc.setQueryData(submissionKeys.messages(id), messages);
    },
  });
}
```

---

### Wizard Step Hook

**`src/hooks/useWizard.ts`**

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateSubmission, useSaveStep, useSubmitForReview } from './useSubmissions';

export function useWizard() {
  const navigate = useNavigate();
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const createMutation = useCreateSubmission();
  const saveMutation = useSaveStep(submissionId ?? '');
  const submitMutation = useSubmitForReview(submissionId ?? '');

  const startWizard = async () => {
    const submission = await createMutation.mutateAsync();
    setSubmissionId(submission.id);
    setCurrentStep(0);
    navigate(`/submissions/${submission.id}/wizard/0`);
  };

  const saveStep = async (step: number, data: Record<string, unknown>) => {
    if (!submissionId) return;
    await saveMutation.mutateAsync({ step, data });
    setCurrentStep(step + 1);
  };

  const submitForReview = async () => {
    if (!submissionId) return;
    await submitMutation.mutateAsync();
    navigate(`/submissions/${submissionId}`);
  };

  return {
    submissionId,
    currentStep,
    startWizard,
    saveStep,
    submitForReview,
    isLoading: createMutation.isPending || saveMutation.isPending || submitMutation.isPending,
  };
}
```

---

### Example: Create & Navigate Wizard

```typescript
// src/pages/submissions/NewSubmissionButton.tsx
import { useWizard } from '@/hooks/useWizard';

export function NewSubmissionButton() {
  const { startWizard, isLoading } = useWizard();

  return (
    <button onClick={startWizard} disabled={isLoading}>
      {isLoading ? 'Creating...' : 'New Submission'}
    </button>
  );
}

// src/pages/submissions/WizardStep0.tsx
import { useForm } from 'react-hook-form';
import { useSaveStep } from '@/hooks/useSubmissions';
import type { Step0Payload } from '@/types/submission.types';

export function WizardStep0({ submissionId, onNext }: { submissionId: string; onNext: () => void }) {
  const { register, handleSubmit } = useForm<Step0Payload>();
  const save = useSaveStep(submissionId);

  const onSubmit = async (data: Step0Payload) => {
    await save.mutateAsync({ step: 0, data });
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('appName')} placeholder="Application name" />
      <textarea {...register('problemStatement')} placeholder="Describe the problem (min 100 chars)" />
      <select {...register('priority')}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
      </select>
      <button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving...' : 'Save & Next'}
      </button>
    </form>
  );
}
```

---

### Example: Review Queue Page

```typescript
// src/pages/submissions/ReviewQueuePage.tsx
import { useReviewQueue } from '@/hooks/useSubmissions';
import { usePermissions } from '@/hooks/usePermissions';

export function ReviewQueuePage() {
  const { canApprove } = usePermissions();
  const { data, isLoading, isError } = useReviewQueue();

  if (!canApprove()) return <div>Access denied</div>;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Failed to load review queue</div>;

  return (
    <ul>
      {data?.map((submission) => (
        <li key={submission.id}>
          <span>{submission.ref}</span>
          <span>{submission.title}</span>
          <span className={`badge badge-${submission.priority.toLowerCase()}`}>
            {submission.priority}
          </span>
          <span>{submission.status}</span>
        </li>
      ))}
    </ul>
  );
}
```

---

### Example: Status Action Buttons

```typescript
// src/components/submissions/StatusActions.tsx
import { useChangeStatus } from '@/hooks/useSubmissions';
import { useAuthStore } from '@/store/auth.store';
import type { Submission, SubmissionStatus } from '@/types/submission.types';

interface Props {
  submission: Submission;
}

export function StatusActions({ submission }: Props) {
  const user = useAuthStore((s) => s.user);
  const { mutate: changeStatus, isPending } = useChangeStatus(submission.id);
  const isManager = user?.role === 'manager' || user?.role === 'super_admin';
  const isOwner = user?.id === submission.requestorId;

  if (submission.status === 'Approved' || submission.status === 'Rejected') {
    return <span className="text-gray-500">Final decision made</span>;
  }

  return (
    <div className="flex gap-2">
      {isManager && submission.status === 'Under Review' && (
        <>
          <button
            onClick={() => changeStatus('Approved')}
            disabled={isPending}
            className="btn btn-success"
          >
            Approve
          </button>
          <button
            onClick={() => changeStatus('Rejected')}
            disabled={isPending}
            className="btn btn-danger"
          >
            Reject
          </button>
          <button
            onClick={() => changeStatus('Awaiting Input')}
            disabled={isPending}
            className="btn btn-warning"
          >
            Request Info
          </button>
        </>
      )}

      {isOwner && submission.status === 'Awaiting Input' && (
        <button
          onClick={() => changeStatus('Under Review')}
          disabled={isPending}
          className="btn btn-primary"
        >
          Resubmit
        </button>
      )}
    </div>
  );
}
```

---

### Example: Chat Messages

```typescript
// src/components/submissions/ChatPanel.tsx
import { useState } from 'react';
import { useSubmissionMessages, useAddMessage } from '@/hooks/useSubmissions';

interface Props {
  submissionId: string;
}

export function ChatPanel({ submissionId }: Props) {
  const [text, setText] = useState('');
  const { data: messages, isLoading } = useSubmissionMessages(submissionId);
  const { mutate: addMessage, isPending } = useAddMessage(submissionId);

  const handleSend = () => {
    if (!text.trim()) return;
    addMessage(text, { onSuccess: () => setText('') });
  };

  if (isLoading) return <div>Loading messages...</div>;

  return (
    <div>
      <ul className="messages-list">
        {messages?.map((msg) => (
          <li
            key={msg.id}
            className={`message ${msg.self ? 'message-self' : 'message-other'}`}
          >
            <div className="message-meta">
              <span className="author">{msg.author}</span>
              <span className="role">{msg.role}</span>
              <span className="time">{msg.time}</span>
            </div>
            <div className="message-text">{msg.text}</div>
          </li>
        ))}
      </ul>
      <div className="message-input">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          rows={2}
        />
        <button onClick={handleSend} disabled={isPending || !text.trim()}>
          {isPending ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
```

---

## Notification Side-Effects

The following status transitions automatically create in-app notifications. Your frontend should poll `GET /notifications` or listen to a real-time channel to refresh the notification badge.

| Trigger | Notified User(s) | Notification Type | Message |
|---------|-----------------|-------------------|---------|
| `Draft` → `Under Review` | All active managers | `approval` | `"DMD-0001 — 'Title' has been submitted for review"` |
| `Under Review` → `Approved` | Requestor | `approval` | `"DMD-0001 has been approved"` |
| `Under Review` → `Rejected` | Requestor | `approval` | `"DMD-0001 has been rejected"` |
| `Under Review` → `Awaiting Input` | Requestor | `request` | `"Additional information has been requested for DMD-0001"` |
| `Awaiting Input` → `Under Review` | All active managers | `request` | `"DMD-0001 has been updated with additional information"` |

Each notification includes a `linkTo` field in the format `/app/submissions/:id` that you can use to navigate the user directly to the relevant submission.

---

## Key Implementation Notes

1. **Create before showing the wizard** — Call `POST /submissions` immediately when the user clicks "New Submission". The ID is needed for all subsequent `PATCH /step/:n` calls. Don't wait until the user fills the form.

2. **Priority is stored lowercase, returned capitalised** — Send `"priority": "high"` in step 0 payload; receive `"priority": "High"` in all responses.

3. **The `self` flag on messages** — Computed server-side by comparing the message author name to the currently authenticated user's full name. Use it to decide bubble alignment (right = self, left = other).

4. **`title` and `description` auto-populate** — After saving Step 0, `title` = `appName` and `description` = `problemStatement`. Use these for the list and detail header displays.

5. **`category` auto-populates** — After saving Step 1, `category` = first value of `appType` array.

6. **Step saving is idempotent** — Re-saving the same step updates the fields and keeps `completedSteps` deduplicated. Safe to call on every "Next" click.

7. **Submit validates Step 0** — `appName` and `problemStatement` must be non-empty. Always complete Step 0 before enabling the final submit button.

8. **Manager list view excludes Drafts** — `GET /submissions` for a manager role silently adds `status: { $ne: 'Draft' }` unless a `status` filter is passed explicitly.

9. **Review queue sorts by priority** — The ordering is `critical > high > medium > low`, applied after the database query. No client-side sorting needed.

10. **Approved and Rejected are terminal** — Any `PATCH /status` call on a `Approved` or `Rejected` submission returns `403`. Hide status action buttons for terminal submissions.
