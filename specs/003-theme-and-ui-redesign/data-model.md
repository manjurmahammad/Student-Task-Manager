# Data Model: Light and Dark Mode + Frontend Redesign

**Feature**: `003-theme-and-ui-redesign`  
**Date**: 2026-12-01  
**Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md)

## 1. Entities

### 1.1 `ThemePreference` (Persisted User Setting)

Represents the user's selected appearance mode stored independently from task data.

| Field / Value | Type | Required | Default | Constraints & Validation Rules |
|---|---|---|---|---|
| `value` | `'light' \| 'dark' \| 'system'` | Yes | `'system'` | Must strictly equal `'light'`, `'dark'`, or `'system'`; any missing, empty, or invalid stored value falls back safely to `'system'` |
| `storageKey` | `string` (constant) | Yes | `'student_task_manager_theme_v1'` | Stored separately from `student_task_manager_tasks_v1`; modifying or clearing theme MUST NOT mutate task records |

### 1.2 `ResolvedTheme` (Runtime Derived State)

Represents the effective visual theme applied to `document.documentElement` (`class="dark"` + `style.colorScheme`).

| Field | Type | Derivation Rule |
|---|---|---|
| `resolvedTheme` | `'light' \| 'dark'` | Equals `themePreference` when `'light'` or `'dark'`; when `themePreference === 'system'`, resolves to `'dark'` if `window.matchMedia('(prefers-color-scheme: dark)').matches` is `true`, otherwise `'light'` |
| `isDark` | `boolean` | `resolvedTheme === 'dark'` |

### 1.3 `DesignTokens` (Semantic CSS Token Contract)

Semantic CSS custom properties defined on `:root` (Light) and `.dark` (Dark) in `src/index.css` and exposed to Tailwind CSS v4 utilities.

| Token Group | Semantic Tokens | Purpose |
|---|---|---|
| Background | `--color-bg`, `--color-bg-subtle` | Page canvas and recessed control/track backgrounds |
| Surface / Card | `--color-surface`, `--color-surface-elevated`, `--color-surface-hover` | Cards, sticky form panel, header, hover surfaces |
| Typography | `--color-text-primary`, `--color-text-secondary`, `--color-text-muted` | Headings, body copy, metadata labels (`>= 4.5:1` contrast) |
| Borders | `--color-border`, `--color-border-strong` | Card outlines, dividers, form input borders (`>= 3:1` contrast for interactive inputs) |
| Accent | `--color-accent`, `--color-accent-hover`, `--color-accent-soft`, `--color-accent-text` | Primary actions, active filter/theme indicators, brand badges |
| Semantic States | `--color-success-*`, `--color-warning-*`, `--color-danger-*`, `--color-info-*` | Feedback banners, priority badges, overdue badges, inline errors |
| Elevation & Focus | `--shadow-card`, `--shadow-elevated`, `--color-focus-ring` | Subtle SaaS card depth and accessible `focus-visible` outlines |

### 1.4 `LoadingState` (UI Hydration / Async-Ready View State)

| Field | Type | Default | Notes |
|---|---|---|---|
| `isLoading` | `boolean` | `false` | Controls rendering of reusable themed loading skeletons in `DashboardStats` / `TaskList` without adding artificial delays to synchronous `localStorage` loads |

## 2. State Transitions & OS Sync Rules

```text
  [Page Load (index.html pre-paint script)]
     │
     ├── stored === 'light'  ──► resolved = 'light' (remove .dark)
     ├── stored === 'dark'   ──► resolved = 'dark'  (add .dark)
     └── missing / 'system' / invalid
            └── matchMedia('(prefers-color-scheme: dark)').matches
                   ├── true  ──► resolved = 'dark'
                   └── false ──► resolved = 'light'

  [User clicks ThemeSelector option ('light' | 'dark' | 'system')]
     └── Save preference to themeStorage -> Recompute resolvedTheme -> Sync document.documentElement

  [OS prefers-color-scheme change event fires]
     ├── themePreference === 'system' ──► Recompute resolvedTheme & sync document.documentElement immediately
     └── themePreference === 'light' | 'dark' ──► Ignored (explicit user override preserved)
```

## 3. Existing `Task` Entity Preservation

All `Task`, `TaskInput`, `TaskFilters`, `DashboardSummary`, and `FeedbackBanner` definitions from [001-student-task-manager/data-model.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/data-model.md) remain **unchanged** (`student_task_manager_tasks_v1`).
