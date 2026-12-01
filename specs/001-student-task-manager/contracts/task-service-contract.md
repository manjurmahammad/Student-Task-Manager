# Interface Contracts: Student Task Manager

**Feature**: `001-student-task-manager`  
**Date**: 2026-11-30  
**Purpose**: Define the explicit module boundaries required by Constitution Principle IV (`Frontend & Backend Separation`, amended v2.0.0) between UI components, state hooks, validation utilities, and the `localStorage` service layer.

## 1. Storage Service Contract (`src/services/taskStorage.js`)

UI components MUST NOT access `window.localStorage` directly. All persistence flows through this service contract.

### `loadTasks()`
- **Returns**: `{ ok: boolean, data: Task[], error: string | null }`
- **Behavior**:
  - Reads `STORAGE_KEY` (`student_task_manager_tasks_v1`).
  - If absent, returns `{ ok: true, data: [], error: null }`.
  - Parses JSON safely, filters/validates stored task records, and returns `{ ok: true, data: validatedTasks, error: null }`.
  - If storage is inaccessible or JSON is corrupted, catches errors and returns `{ ok: false, data: [], error: 'Unable to load saved tasks from browser storage.' }`.

### `saveTasks(tasks)`
- **Input**: `tasks: Task[]`
- **Returns**: `{ ok: boolean, error: string | null }`
- **Behavior**:
  - Validates that `tasks` is an array.
  - Serializes and writes to `STORAGE_KEY`.
  - Catches `QuotaExceededError` or disabled-storage exceptions and returns `{ ok: false, error: 'Unable to save tasks to browser storage.' }`.

### `clearTasks()`
- **Returns**: `{ ok: boolean, error: string | null }`
- **Behavior**: Removes `STORAGE_KEY` cleanly (primarily for testing/reset utilities).

## 2. Validation & Domain Utility Contracts

### `validateTaskInput(input)` (`src/utils/taskValidation.js`)
- **Input**: `{ title, description, priority, dueDate }`
- **Returns**:
  ```js
  {
    isValid: boolean,
    errors: {
      title?: string,
      description?: string,
      priority?: string,
      dueDate?: string
    },
    normalized: {
      title: string,
      description: string,
      priority: 'Low' | 'Medium' | 'High',
      dueDate: string
    }
  }
  ```
- **Rules**:
  - Trims `title`; if empty (`""`), `isValid = false` and `errors.title = "Task title is required."`.
  - Enforces `title.length <= 120` and `description.length <= 1000`.
  - Defaults `priority` to `'Medium'` when omitted/empty; rejects unknown priority values.
  - Allows empty `dueDate` (`""`); if non-empty, requires valid `YYYY-MM-DD` calendar date.

### `isTaskOverdue(task, todayISO)` & `computeDashboardStats(tasks, todayISO)` (`src/utils/taskUtils.js`)
- `isTaskOverdue(task, todayISO)`: Returns `boolean` (`task.status === 'Pending' && Boolean(task.dueDate) && task.dueDate < todayISO`).
- `computeDashboardStats(tasks, todayISO)`: Returns `{ total, pending, completed, overdue }`.
- `filterTasks(tasks, filters)`: Applies `status`, `priority`, and case-insensitive `searchQuery` substring match on `task.title` using logical AND.

## 3. Centralized State Hook Contract (`src/hooks/useTasks.js`)

Exposes state and actions consumed by `App.jsx`:

- **State**:
  - `tasks`: `Task[]` (full persisted list)
  - `filteredTasks`: `Task[]` (derived via `filterTasks`)
  - `stats`: `{ total, pending, completed, overdue }` (derived via `computeDashboardStats`)
  - `filters`: `{ status, priority, searchQuery }`
  - `editingTask`: `Task | null` (task currently loaded in edit mode, or `null`)
  - `feedback`: `{ type: 'success' | 'error', message: string } | null`
- **Actions**:
  - `addTask(input)` → `{ ok: boolean, errors?: object }` (validates, prepends/appends task, saves to storage, sets success/error feedback)
  - `updateTask(id, input)` → `{ ok: boolean, errors?: object }` (validates, updates matching task and `updatedAt`, saves to storage, clears `editingTask`, sets feedback)
  - `deleteTask(id)` → `{ ok: boolean }` (removes task, saves to storage, clears `editingTask` if deleting active edit target, sets feedback)
  - `toggleTaskStatus(id)` → `{ ok: boolean }` (toggles `'Pending' <-> 'Completed'`, updates `updatedAt`, saves to storage, sets feedback)
  - `startEditing(task)` / `cancelEditing()`
  - `setStatusFilter(status)` / `setPriorityFilter(priority)` / `setSearchQuery(query)` / `clearFilters()`
  - `dismissFeedback()`

## 4. Reusable UI Component Contracts (`src/components/`)

| Component | Props | Responsibility |
|---|---|---|
| `Header` | `totalCount` | App title, brief student tagline, responsive top layout |
| `FeedbackBanner` | `feedback`, `onDismiss` | Accessible status/alert banner for success & error messages |
| `DashboardStats` | `stats` | 4 responsive stat cards: Total, Pending, Completed, Overdue |
| `TaskForm` | `editingTask`, `onSubmit`, `onCancelEdit` | Controlled create/edit form with inline validation errors & reset |
| `TaskFilters` | `filters`, `onStatusChange`, `onPriorityChange`, `onSearchChange`, `onClearFilters`, `hasActiveFilters` | Status pills/select, priority select, title search input, clear button |
| `TaskList` | `tasks`, `totalTaskCount`, `hasActiveFilters`, `onToggleStatus`, `onEdit`, `onDelete`, `onClearFilters` | Renders grid/list of `TaskCard`s or contextual empty state |
| `TaskCard` | `task`, `isOverdue`, `onToggleStatus`, `onEdit`, `onDelete` | Displays title, optional description/due date, priority badge, status/overdue badge, complete/edit/delete buttons (with delete confirmation step) |
