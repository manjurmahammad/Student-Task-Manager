# Interface Contracts: Theme Management & Redesigned UI

**Feature**: `003-theme-and-ui-redesign`  
**Date**: 2026-12-01  
**Purpose**: Define clean module contracts between `themeStorage`, `useTheme`, `useTasks`, and redesigned UI components while preserving all existing contracts from `001-student-task-manager`.

## 1. Theme Storage Service Contract (`src/services/themeStorage.js`)

UI components and hooks MUST NOT read or write `window.localStorage` directly (Constitution Principle IV).

### Constants
- `THEME_STORAGE_KEY = 'student_task_manager_theme_v1'`
- `VALID_THEME_PREFERENCES = ['light', 'dark', 'system']`
- `DEFAULT_THEME_PREFERENCE = 'system'`

### `loadThemePreference()`
- **Returns**: `'light' | 'dark' | 'system'`
- **Behavior**:
  - Reads `THEME_STORAGE_KEY` safely inside `try/catch`.
  - Returns stored value if it is one of `'light'`, `'dark'`, or `'system'`.
  - Returns `'system'` when absent, invalid, or storage access throws.

### `saveThemePreference(preference)`
- **Input**: `'light' | 'dark' | 'system'`
- **Returns**: `{ ok: boolean, error: string | null }`
- **Behavior**:
  - Validates `preference` against `VALID_THEME_PREFERENCES`.
  - Writes to `THEME_STORAGE_KEY` inside `try/catch` without touching `student_task_manager_tasks_v1`.
  - Returns `{ ok: false, error: '...' }` safely on storage failure without throwing.

## 2. Theme Hook Contract (`src/hooks/useTheme.js`)

### `useTheme()`
- **Returns**:
  - `themePreference`: `'light' | 'dark' | 'system'` (user selection, defaults to `'system'`)
  - `resolvedTheme`: `'light' | 'dark'` (effective theme applied to document root)
  - `isDark`: `boolean` (`resolvedTheme === 'dark'`)
  - `setThemePreference(nextPreference)`: updates `themePreference`, persists via `saveThemePreference`, and syncs `document.documentElement`
- **Side Effects**:
  - Subscribes to `window.matchMedia('(prefers-color-scheme: dark)')` `'change'` event (with legacy `addListener`/`removeListener` fallback if needed) when `themePreference === 'system'` and cleans up on unmount or preference change.
  - Synchronizes `document.documentElement.classList.toggle('dark', isDark)` and `document.documentElement.style.colorScheme = resolvedTheme`.

## 3. Reusable UI & Component Contracts (`src/components/`)

| Component | Props | Responsibility & Contract |
|---|---|---|
| `ThemeSelector` (`new`) | `themePreference`, `onChange` | Accessible 3-option segmented control (`Light`, `Dark`, `System`) inside `role="group"` (`aria-label="Theme preference"`), each button using `aria-pressed={themePreference === option}` and visible focus rings |
| `LoadingSkeleton` (`new`) | `variant` (`'stats' \| 'tasks'`), `count` | Reusable themed skeleton cards (`role="status"`, `aria-busy="true"`, `aria-label="Loading tasks"`) rendered when `isLoading` is true |
| `Header` | `totalCount`, `themePreference`, `onSelectTheme` | Sticky/clean SaaS top bar with app branding, total task pill badge, and `ThemeSelector` |
| `FeedbackBanner` | `feedback`, `onDismiss` | Preserves `role="alert"` (`error`) / `role="status"` (`success`) and dismiss button using semantic state tokens |
| `DashboardStats` | `stats`, `isLoading` | Preserves `data-testid="stat-total|pending|completed|overdue"` and `grid-cols-2 lg:grid-cols-4` while upgrading SaaS card tokens/icons and skeleton support |
| `TaskForm` | `editingTask`, `onSubmit`, `onCancelEdit` | Preserves `#task-title`, `#task-description`, `#task-priority`, `#task-due-date` labels/IDs, inline validation messages, rapid-submit lock, and `Add Task` / `Save Changes` / `Cancel` controls inside sticky desktop left column |
| `TaskFilters` | `filters`, `onStatusChange`, `onPriorityChange`, `onSearchChange`, `onClearFilters`, `hasActiveFilters` | Preserves `role="group" aria-label="Filter by status"`, `#filter-priority`, `#filter-search`, and `Clear Filters` button with redesigned SaaS toolbar styling |
| `TaskList` | `tasks`, `totalTaskCount`, `hasActiveFilters`, `isLoading`, `onToggleStatus`, `onEdit`, `onDelete`, `onClearFilters` | Preserves `grid-cols-1 md:grid-cols-2`, zero-tasks empty state (`No tasks yet`), empty-filter state (`No tasks match your filters`), and adds `isLoading` skeleton branch |
| `TaskCard` | `task`, `isOverdue`, `onToggleStatus`, `onEdit`, `onDelete` | Preserves `<article>`, `break-words`, priority/status/overdue badges, `Complete`/`Reopen`, `Edit`, and guarded 2-step `Delete` → `Confirm`/`Cancel` |

## 4. Compatibility Guarantee for Existing `useTasks` & `taskStorage`

- `src/services/taskStorage.js`, `src/utils/dateUtils.js`, `src/utils/taskValidation.js`, and `src/utils/taskUtils.js` remain **untouched**.
- `src/hooks/useTasks.js` preserves its entire return interface and adds `isLoading` (default `false` for synchronous `localStorage`).
- All future UI modules (such as the planned AI Assistant interface) consume `--color-*` / `--shadow-*` CSS tokens defined in `src/index.css` so Light/Dark/System support works automatically.
