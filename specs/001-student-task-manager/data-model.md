# Data Model: Student Task Manager

**Feature**: `001-student-task-manager`  
**Date**: 2026-11-30  
**Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/spec.md)

## 1. Entities

### 1.1 `Task` (Persisted Entity)

Represents a single student homework item, assignment, or to-do entry stored in `localStorage`.

| Field | Type | Required | Default | Constraints & Validation Rules |
|---|---|---|---|---|
| `id` | `string` | Yes | Generated (`crypto.randomUUID()` with fallback) | Non-empty unique identifier |
| `title` | `string` | Yes | — | Trimmed non-empty string (`1..120` chars); whitespace-only rejected |
| `description` | `string` | No | `""` | Trimmed string (`0..1000` chars); optional |
| `priority` | `'Low' \| 'Medium' \| 'High'` | Yes (defaults if omitted) | `'Medium'` | Must be one of `'Low'`, `'Medium'`, `'High'` |
| `dueDate` | `string` | No | `""` | Either empty `""` or valid calendar date `YYYY-MM-DD` |
| `status` | `'Pending' \| 'Completed'` | Yes | `'Pending'` | Must be `'Pending'` or `'Completed'` |
| `createdAt` | `string` | Yes | ISO-8601 timestamp | Set once on creation (`new Date().toISOString()`) |
| `updatedAt` | `string` | Yes | ISO-8601 timestamp | Updated on every edit or status toggle |

### 1.2 `TaskInput` (Create / Edit Form Payload)

Represents unnormalized form input submitted by the student before validation and defaults are applied.

| Field | Type | Notes |
|---|---|---|
| `title` | `string` | Required; whitespace trimmed before validation |
| `description` | `string` | Optional; defaults to `""` |
| `priority` | `string` | Optional; defaults to `'Medium'` if blank/omitted |
| `dueDate` | `string` | Optional; `""` when cleared/omitted |

### 1.3 `TaskFilters` (Transient UI Filter State)

Represents active filter and search controls (held in React state, not persisted).

| Field | Type | Default | Allowed Values |
|---|---|---|---|
| `status` | `string` | `'All'` | `'All' \| 'Pending' \| 'Completed'` |
| `priority` | `string` | `'All'` | `'All' \| 'Low' \| 'Medium' \| 'High'` |
| `searchQuery` | `string` | `""` | Any string; matched case-insensitively against `task.title` |

### 1.4 `DashboardSummary` (Derived View Model)

Computed in memory from the full `tasks` array (never persisted separately).

| Field | Type | Derivation Rule |
|---|---|---|
| `total` | `number` | `tasks.length` |
| `pending` | `number` | Count of tasks where `task.status === 'Pending'` |
| `completed` | `number` | Count of tasks where `task.status === 'Completed'` |
| `overdue` | `number` | Count of tasks where `isTaskOverdue(task, todayLocalISO)` is `true` |

### 1.5 `FeedbackBanner` (Transient Notification State)

| Field | Type | Values / Notes |
|---|---|---|
| `type` | `'success' \| 'error'` | Determines accessible alert styling and icon |
| `message` | `string` | Human-readable confirmation or safe error description |

## 2. State Transitions & Overdue Rules

```text
  [Create Task (valid title)]
               │
               ▼
         ┌───────────┐   Mark Completed   ┌─────────────┐
         │  Pending  │ ─────────────────► │  Completed  │
         └───────────┘ ◄───────────────── └─────────────┘
               │          Reopen / Undo         │
               │                                │
               ▼                                ▼
   Overdue badge shown iff:            Never overdue regardless
   dueDate !== "" &&                   of dueDate
   dueDate < todayLocalISO
```

- **Local Calendar Date Rule**: `todayLocalISO` is formatted as `YYYY-MM-DD` using the device's local year, month, and day (`date.getFullYear()`, `date.getMonth() + 1`, `date.getDate()`).
- **Overdue Predicate**:
  - `isTaskOverdue(task, todayLocalISO)` returns `true` **if and only if**:
    1. `task.status === 'Pending'`
    2. `Boolean(task.dueDate)` (due date is set)
    3. `task.dueDate < todayLocalISO` (strictly earlier than today's local date)

## 3. `localStorage` Persistence Format

- **Storage Key**: `student_task_manager_tasks_v1`
- **Format**: JSON-serialized array of `Task` objects (`JSON.stringify(tasks)`).
- **Load & Sanitization Behavior**:
  - Missing key → returns empty array `[]` with `{ ok: true, data: [] }`.
  - Malformed JSON or non-array root → returns `{ ok: false, data: [], error: 'Saved tasks could not be read. Starting with an empty list.' }` without throwing.
  - Individual malformed records inside an array → filtered/normalized safely so one bad item does not crash the entire app.
