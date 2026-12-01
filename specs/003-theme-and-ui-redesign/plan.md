# Implementation Plan: Light and Dark Mode + Frontend Redesign

**Branch**: `003-theme-and-ui-redesign` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md)

**Input**: Feature specification from `/specs/003-theme-and-ui-redesign/spec.md`

## Summary

Upgrade the existing Student Task Manager (`React 19`, `Vite`, `JavaScript ES6+`, `Tailwind CSS v4`) with a 3-mode theme system (**Light**, **Dark**, **System**) and a modern SaaS dashboard redesign without rewriting domain/storage logic or breaking existing functionality. The plan introduces semantic CSS design tokens in `src/index.css`, an isolated theme persistence service (`src/services/themeStorage.js`), a live OS-synced `useTheme` hook, a 3-option header `ThemeSelector`, a responsive two-column desktop workspace (`TaskForm` sticky sidebar + `TaskFilters`/`TaskList` main column), reusable `LoadingSkeleton` components, and comprehensive Vitest + React Testing Library tests covering theme switching, OS sync, anti-flash/persistence, contrast/accessibility, responsive layouts, and full task workflow parity.

## Technical Context

**Language/Version**: JavaScript (ES6+), React 19 (`^19.0.0`), HTML5, CSS3  
**Primary Dependencies**: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss` (`^4.0.0`), `@tailwindcss/vite` (`^4.0.0`) — zero new external packages added  
**Storage**: Browser `localStorage` (`student_task_manager_theme_v1` for theme preference, strictly separated from `student_task_manager_tasks_v1` for tasks)  
**Testing**: Vitest (`^3.0.0`), `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`  
**Target Platform**: Modern desktop and mobile browsers (`375px` to `1280px+`)  
**Project Type**: Single-project client-side React + Vite web application  
**Performance Goals**: Instant theme transitions (<50ms, zero wrong-theme pre-paint flash via synchronous `index.html` head script); preserve <100ms task filtering  
**Constraints**: Preserve all existing task features and tests (`001-student-task-manager`); zero component duplication between themes; WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI/large text); no TypeScript or unnecessary dependencies  
**Scale/Scope**: Single-user educational demo; 2 new UI/service modules (`themeStorage.js`, `ThemeSelector.jsx`, `LoadingSkeleton.jsx`) + cohesive styling/layout updates across existing components

## Constitution Check

*GATE: Checked against `.specify/memory/constitution.md` (`v2.0.0`) pre-design and post-design.*

| Principle | Pre-Design | Post-Design | How Plan Satisfies Principle |
|---|---|---|---|
| **I. Simplicity & Beginner-Friendliness** | PASS | PASS | Uses plain CSS variables + Tailwind v4 `@theme` + simple React hook; no theme libraries or CSS-in-JS. |
| **II. Clean & Maintainable Code** | PASS | PASS | Semantic design tokens eliminate duplicated color classes; clean separation between storage, hook, and UI. |
| **III. Responsive User Interface** | PASS | PASS | Two-column desktop workspace (`lg:grid-cols-12`) stacks cleanly on mobile/tablet (`375px`, `768px`) with zero horizontal overflow. |
| **IV. Frontend & Backend Separation** *(v2.0.0)* | PASS | PASS | Theme `localStorage` access is isolated in `src/services/themeStorage.js`; UI components never read/write `localStorage` directly. |
| **V. Reusable Components** | PASS | PASS | Adds reusable `ThemeSelector` and `LoadingSkeleton`; single themed components serve both Light and Dark modes without duplication. |
| **VI. Strict Input Validation** | PASS | PASS | `themeStorage` validates stored preference strictly against `['light', 'dark', 'system']` and falls back to `'system'`; existing task validation stays untouched. |
| **VII. Basic Security Practices** | PASS | PASS | Safe `try/catch` storage parsing; inline head script only toggles `.dark` class from validated values; no XSS vectors. |
| **VIII. Readable & Well-Organized Code** | PASS | PASS | Follows existing `src/services/`, `src/hooks/`, `src/components/` structure and preserves clean JSDoc comments. |
| **IX. Verification of Important Features** | PASS | PASS | Automated Vitest + RTL suite covers `themeStorage`, `useTheme` (Light/Dark/System + OS `matchMedia` listener), `LoadingSkeleton`, accessibility/contrast attributes, responsive layout, and all task CRUD/filter/stats flows in both themes. |
| **X. Scope Discipline & YAGNI** | PASS | PASS | No extra npm dependencies; future AI Assistant readiness is achieved purely via shared CSS design tokens (no speculative AI UI). |

## Technical Implementation Strategy

1. **Non-Destructive Incremental Upgrade**: Keep `src/services/taskStorage.js`, `src/utils/dateUtils.js`, `src/utils/taskValidation.js`, and `src/utils/taskUtils.js` untouched so core task behavior and unit tests (`tests/unit/taskStorage.test.js`, `taskValidation.test.js`, `taskUtils.test.js`) remain 100% preserved.
2. **Token-First Styling (`src/index.css`)**: Define Light and Dark semantic tokens once, then refactor component classes to consume those tokens consistently across `Header`, `FeedbackBanner`, `DashboardStats`, `TaskForm`, `TaskFilters`, `TaskList`, `TaskCard`, and `LoadingSkeleton`.
3. **3-Mode Theme Engine (`themeStorage.js` + `useTheme.js` + `index.html`)**: Upgrade from the current 2-state toggle (`light`/`dark`) to explicit `'light' | 'dark' | 'system'` preference state with live `matchMedia` synchronization and pre-paint head script parity.
4. **Two-Column SaaS Workspace (`App.jsx`)**: Restructure the main container to display full-width `DashboardStats` above a 12-column desktop workspace (`4` cols sticky `TaskForm`, `8` cols `TaskFilters` + `TaskList`).
5. **Test Compatibility & Expansion**: Preserve all 26 core task/unit/layout tests unchanged (out of 28 currently passing tests), update the 2 legacy single-button theme tests in `tests/integration/App.test.jsx` to target the new 3-option `ThemeSelector`, and add unit + integration tests for `themeStorage`, `System` live OS change events, `LoadingSkeleton`, contrast/accessibility attributes, and task workflows under both themes.

## Design-Token Architecture

In `src/index.css`:
- Keep `@import "tailwindcss";` and `@custom-variant dark (&:where(.dark, .dark *));`.
- Define semantic CSS custom properties under `:root` (Light Mode) and `.dark` (Dark Mode), mapped into Tailwind v4 `@theme inline` utility names:
  - **Backgrounds**: `--color-bg` (`#f8fafc` / `#090d16`), `--color-bg-subtle` (`#f1f5f9` / `#131b2e`)
  - **Surfaces / Cards**: `--color-surface` (`#ffffff` / `#111827`), `--color-surface-elevated` (`#ffffff` / `#1e293b`), `--color-surface-hover` (`#f8fafc` / `#1f2937`)
  - **Text**: `--color-text-primary` (`#0f172a` / `#f8fafc`), `--color-text-secondary` (`#475569` / `#cbd5e1`), `--color-text-muted` (`#64748b` / `#94a3b8`)
  - **Borders**: `--color-border` (`#e2e8f0` / `#1e293b`), `--color-border-strong` (`#cbd5e1` / `#334155`)
  - **Accent**: `--color-accent` (`#4f46e5` / `#6366f1`), `--color-accent-hover` (`#4338ca` / `#818cf8`), `--color-accent-soft` (`#eef2ff` / `rgba(99,102,241,0.16)`), `--color-accent-text` (`#4338ca` / `#c7d2fe`)
  - **Semantic Statuses**: `--color-success-*`, `--color-warning-*`, `--color-danger-*`, `--color-info-*` (paired background, border, and accessible foreground tokens for banners, stats, priority pills, and overdue badges)
  - **Shadows & Focus Rings**: `--shadow-card`, `--shadow-elevated`, `--color-focus-ring` (`#4f46e5` / `#818cf8`)
- Because all tokens live on `:root` / `.dark`, any future feature (including the future AI Assistant panel) can reuse the exact same utility classes (`bg-surface`, `text-text-primary`, `border-border`, etc.) without theme-specific branching.

## Light, Dark, and System Theme Implementation

1. **Pre-Paint Anti-Flash (`index.html`)**: Inline IIFE reads `student_task_manager_theme_v1`; if `'dark'`, adds `.dark`; if `'light'`, removes `.dark`; otherwise (`'system'`, missing, or invalid), evaluates `window.matchMedia('(prefers-color-scheme: dark)').matches`. Sets `document.documentElement.style.colorScheme` synchronously before React mounts.
2. **Storage Service (`src/services/themeStorage.js`)**: Provides `loadThemePreference()` and `saveThemePreference(preference)` validating against `['light', 'dark', 'system']` with safe `try/catch` error handling and complete isolation from `student_task_manager_tasks_v1`.
3. **Hook (`src/hooks/useTheme.js`)**:
   - Initializes `themePreference` via `loadThemePreference()` (default `'system'`).
   - Derives `resolvedTheme` (`'light' | 'dark'`) from `themePreference` and `prefers-color-scheme`.
   - Subscribes to `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ...)` when `themePreference === 'system'` so live OS changes update the UI immediately without reload, while ignoring OS changes when `light` or `dark` is explicitly selected.
   - Exposes `{ themePreference, resolvedTheme, isDark, setThemePreference }`.

## Responsive Two-Column Dashboard Layout

- **Root Shell (`App.jsx`)**: `min-h-screen overflow-x-hidden bg-bg text-text-primary transition-colors`.
- **Header (`Header.jsx`)**: Full-width surface bar with title, concise subtitle, total tasks badge, and `ThemeSelector` wrapping cleanly on `375px` mobile screens.
- **Main Container (`max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6`)**:
  - `FeedbackBanner` (full width when active)
  - `DashboardStats` (`grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4` — preserving existing responsive grid classes tested by `US5`)
  - **Two-Column Workspace (`grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start`)**:
    - **Left Column (`lg:col-span-4 lg:sticky lg:top-6`)**: `TaskForm` inside an elevated card panel
    - **Right Column (`lg:col-span-8 space-y-6`)**: `TaskFilters` toolbar above `TaskList` (`grid-cols-1 gap-4 md:grid-cols-2` — preserving existing `US5` task list grid classes)

## Reusable Loading Skeleton Components

- **`src/components/LoadingSkeleton.jsx`**:
  - Supports `variant="stats"` (4 shimmering stat placeholder cards matching `DashboardStats`) and `variant="tasks"` (placeholder cards matching `TaskCard` layout).
  - Uses `role="status"`, `aria-busy="true"`, and screen-reader label (`"Loading..."`) styled with semantic `--color-surface` and `--color-bg-subtle` tokens so skeletons look crisp in both Light and Dark modes.
- **`useTasks.js` Integration**: Exposes `isLoading` (initialized to `false` because `localStorage` loads synchronously, preventing any delay or breakage in existing tests) and allows `DashboardStats` / `TaskList` to accept `isLoading` directly for testing and future async data sources.

## Project Structure & Component Responsibilities

### Documentation (this feature)

```text
specs/003-theme-and-ui-redesign/
├── plan.md                                 # Technical implementation plan (this file)
├── research.md                             # Phase 0 architecture & token research
├── data-model.md                           # Phase 1 ThemePreference, ResolvedTheme, DesignTokens
├── quickstart.md                           # Phase 1 setup & validation guide
├── contracts/
│   └── theme-and-ui-contract.md            # Phase 1 service, hook, and component contracts
└── tasks.md                                # Phase 2 output (/speckit-tasks command - not created here)
```

### Source Code (repository root)

```text
index.html                                  # Updated anti-flash pre-paint theme script + semantic body classes
src/
├── index.css                               # Semantic Light/Dark CSS variables + Tailwind v4 @theme tokens
├── App.jsx                                 # Two-column SaaS workspace layout + useTheme/useTasks wiring
├── services/
│   ├── taskStorage.js                      # [PRESERVED] Task persistence
│   └── themeStorage.js                     # [NEW] Isolated theme preference localStorage service
├── hooks/
│   ├── useTasks.js                         # [UPDATED] Add isLoading state (default false); keep all task actions intact
│   └── useTheme.js                         # [UPDATED] 3-mode (light/dark/system) state + OS matchMedia listener
└── components/
    ├── ThemeSelector.jsx                   # [NEW] Accessible 3-option segmented control (Light / Dark / System)
    ├── LoadingSkeleton.jsx                 # [NEW] Reusable themed skeleton placeholders for stats & task cards
    ├── Header.jsx                          # [UPDATED] SaaS header integrating ThemeSelector
    ├── FeedbackBanner.jsx                  # [UPDATED] Token-styled success/error banner
    ├── DashboardStats.jsx                  # [UPDATED] SaaS summary cards + isLoading skeleton support
    ├── TaskForm.jsx                        # [UPDATED] Sticky SaaS form panel preserving all IDs/validation/lock
    ├── TaskFilters.jsx                     # [UPDATED] Modern search & filter toolbar preserving all controls
    ├── TaskList.jsx                        # [UPDATED] Task grid + empty/loading states using semantic tokens
    └── TaskCard.jsx                        # [UPDATED] Redesigned task card preserving badges, wrapping & 2-step delete
tests/
├── unit/
│   ├── themeStorage.test.js                # [NEW] Theme preference validation, fallback, storage error isolation
│   ├── taskStorage.test.js                 # [PRESERVED]
│   ├── taskUtils.test.js                   # [PRESERVED]
│   └── taskValidation.test.js              # [PRESERVED]
└── integration/
    └── App.test.jsx                        # [UPDATED] Preserve task/layout tests + update/expand 3-mode theme, OS sync, skeleton, contrast/a11y & two-column layout tests
```

## Accessibility Requirements

- **Color Contrast**: All text/background and interactive border pairs adhere to WCAG AA (`>= 4.5:1` normal text, `>= 3:1` large text, icons, and input/card boundaries) in both Light and Dark themes.
- **Semantic Landmarks & Controls**: `<header>`, `<main>`, `<section aria-label=...>`, `<article>`, `role="status"` / `role="alert"` on banners, `role="group"` with `aria-pressed` on `ThemeSelector` and status filters.
- **Keyboard Navigation & Focus Rings**: Every button, segmented control option, select, input, and textarea supports full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`/`Space`) with visible `focus-visible:ring-2` indicators using `--color-focus-ring`.
- **Motion Sensitivity**: Respect `prefers-reduced-motion` on theme/skeleton transitions.

## Testing & Validation Strategy

1. **Preserve Existing Tests (`npm test`)**: Keep all existing unit tests (`taskStorage`, `taskValidation`, `taskUtils`) and `US1`–`US5` task/layout integration tests passing with zero regressions; update the 2 legacy single-button theme tests in `tests/integration/App.test.jsx` to assert the new 3-option `ThemeSelector` (`Light`, `Dark`, `System`) while preserving dark-preference auto-detection and persistence checks.
2. **New Automated Test Coverage**:
   - **Unit (`tests/unit/themeStorage.test.js`)**: Default `'system'`, valid load/save (`'light'`, `'dark'`, `'system'`), invalid value fallback, `localStorage` error resilience, non-interference with `student_task_manager_tasks_v1`.
   - **Integration (`tests/integration/App.test.jsx`)**:
     - Switching across `Light`, `Dark`, and `System` via `ThemeSelector` and persisting across remounts.
     - Live OS `matchMedia` change listener updating UI when in `System` mode, and ignoring OS changes when overridden to `Light` or `Dark`.
     - Consistent theme application (`dark` class + `colorScheme`) across root and redesigned components.
     - Full task CRUD, filtering, searching, stats, and overdue flows verified in Dark Mode as well as Light Mode.
     - `LoadingSkeleton` rendering (`isLoading` state) and empty/error states in both themes.
     - Two-column desktop workspace (`lg:grid-cols-12`, sticky form column), mobile single-column stack (`overflow-x-hidden`), keyboard accessibility attributes (`aria-pressed`, labels, roles, focus-visible classes), and contrast-safe token structure.
3. **Build & Manual Check (`npm run build` + `quickstart.md`)**: Verify clean Vite production bundle and manual visual inspection at `375px`, `768px`, and `1280px` in Light and Dark modes.

## Phased Implementation Order & Dependencies (Preview for `/speckit-tasks`)

1. **Phase 1 — Theme Foundation & Tokens**: `src/index.css` tokens, `src/services/themeStorage.js`, `src/hooks/useTheme.js`, `index.html` pre-paint script, `tests/unit/themeStorage.test.js`.
2. **Phase 2 — Reusable UI Primitives**: `src/components/ThemeSelector.jsx`, `src/components/LoadingSkeleton.jsx`, `src/hooks/useTasks.js` (`isLoading` prop/state addition).
3. **Phase 3 — Header & Two-Column SaaS Layout**: `src/components/Header.jsx`, `src/components/FeedbackBanner.jsx`, `src/components/DashboardStats.jsx`, `src/App.jsx`.
4. **Phase 4 — Redesigned Forms, Filters & Task Cards**: `src/components/TaskForm.jsx`, `src/components/TaskFilters.jsx`, `src/components/TaskList.jsx`, `src/components/TaskCard.jsx`.
5. **Phase 5 — Test Suite Expansion & Verification**: Update/expand `tests/integration/App.test.jsx`, verify full `npm test` + `npm run build` + `quickstart.md` checks.

## Complexity Tracking

No Constitution violations. All 10 principles in `.specify/memory/constitution.md` (`v2.0.0`) are satisfied cleanly without extra libraries or duplicate components.
