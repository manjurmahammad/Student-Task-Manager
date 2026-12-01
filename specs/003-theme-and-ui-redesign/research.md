# Technical Research: Light and Dark Mode + Frontend Redesign

**Feature**: `003-theme-and-ui-redesign`  
**Date**: 2026-12-01  
**Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md)

## 1. Design-Token Architecture with Tailwind CSS v4

- **Decision**: Define semantic CSS custom properties (`:root` for Light Mode, `.dark` for Dark Mode) in `src/index.css` and map them into Tailwind CSS v4 via `@theme` utility tokens (e.g., `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-text-primary`, `--color-text-secondary`, `--color-border`, `--color-accent`, `--color-accent-hover`, `--color-success`, `--color-warning`, `--color-danger`, plus shadow and focus-ring tokens).
- **Rationale**:
  - Tailwind CSS v4 (`@tailwindcss/vite` already installed) supports native CSS variables and `@theme inline` / semantic CSS tokens cleanly with zero extra plugins or dependencies.
  - Components reference semantic classes/tokens (such as `bg-surface text-text-primary border-border`) or token-backed classes rather than duplicating JSX for Light vs. Dark themes (`FR-006`, `FR-007`).
  - Future features—including the future AI Assistant panel (`FR-009`)—can immediately consume the exact same semantic CSS variables and reusable surface/button/badge primitives without writing theme-specific overrides.
- **Alternatives Considered**:
  - *Inline `dark:` classes repeated across every element*: Works for small color tweaks, but duplicates palette decisions across dozens of JSX nodes and makes global SaaS palette tuning and future AI Assistant consistency harder.
  - *Third-party theming library (`next-themes`, CSS-in-JS)*: Unnecessary runtime and dependency overhead prohibited by `FR-014` and Constitution Principle X.

## 2. Three-Mode Theme State (`Light`, `Dark`, `System`) & Anti-Flash Hydration

- **Decision**:
  1. Separate theme persistence into a dedicated service module `src/services/themeStorage.js` (mirroring `src/services/taskStorage.js` per Constitution Principle IV) using key `student_task_manager_theme_v1` with allowed values `'light' | 'dark' | 'system'` (default `'system'`).
  2. Upgrade `src/hooks/useTheme.js` to manage `themePreference` (`'light' | 'dark' | 'system'`), `resolvedTheme` (`'light' | 'dark'`), `setThemePreference(mode)`, and a live `window.matchMedia('(prefers-color-scheme: dark)')` `change` event listener active whenever `themePreference === 'system'`.
  3. Keep and refine the inline pre-paint script in `index.html` so `'light'`, `'dark'`, `'system'`, missing, or corrupted values resolve `.dark` and `style.colorScheme` synchronously before React mounts, eliminating white/dark flash (`FR-005`).
- **Rationale**:
  - Inspecting the existing `src/hooks/useTheme.js` revealed it currently stores only `'light' | 'dark'` and does not support explicit `'system'` selection or live OS preference listeners.
  - Isolating `localStorage` access in `src/services/themeStorage.js` preserves strict UI/storage separation (Constitution Principle IV) and keeps theme preference 100% isolated from `student_task_manager_tasks_v1`.
- **Alternatives Considered**:
  - *Storing theme inside a combined app-settings + tasks key*: Risks corrupting or wiping student tasks when resetting theme preferences (`FR-004`).
  - *React Context provider for theme*: Overkill for a shallow component tree where `App.jsx` passes `themePreference`, `resolvedTheme`, and `onSelectTheme` directly to `Header`; easy to wrap later if future AI Assistant drawers need deep access.

## 3. Header 3-Option Segmented Theme Selector

- **Decision**: Replace the existing single Light/Dark toggle button in `src/components/Header.jsx` with a reusable `ThemeSelector` component (`src/components/ThemeSelector.jsx`) implementing a 3-option segmented control (`Light`, `Dark`, `System`) with `role="group"` / `aria-label="Theme preference"` and `aria-pressed` per button (or `radiogroup` with arrow-key support; `role="group"` with `aria-pressed` keeps `Tab` + `Enter`/`Space` consistent with existing `TaskFilters` status buttons).
- **Rationale**:
  - Directly fulfills the clarified `FR-002` decision (`3-option segmented control`).
  - Uses crisp inline SVG icons + concise text labels (`Light`, `Dark`, `System`) sized cleanly for mobile (`375px`) and desktop (`1280px+`) viewports.
  - Note on existing tests: `tests/integration/App.test.jsx` currently has 2 assertions in `describe('Student Task Manager Integration - Theme Toggle')` targeting the legacy single button (`Switch to dark mode`). Those 2 theme-specific assertions will be updated to test the new 3-option `ThemeSelector` alongside all 24 existing task/layout/unit tests so the full suite passes cleanly.

## 4. Responsive Two-Column SaaS Workspace Layout

- **Decision**: Upgrade `src/App.jsx` from a single vertical stack to a responsive two-column SaaS workspace below `DashboardStats`:
  - **Top band**: Sticky or elevated SaaS `Header` + `FeedbackBanner` + 4-card `DashboardStats` (`grid-cols-2 lg:grid-cols-4`).
  - **Workspace band**: `grid-cols-1 lg:grid-cols-12` where the left column (`lg:col-span-4 xl:col-span-4`) holds the `lg:sticky lg:top-6` `TaskForm` panel, and the right column (`lg:col-span-8 xl:col-span-8`) holds `TaskFilters` stacked above `TaskList` (`grid-cols-1 md:grid-cols-2`).
- **Rationale**:
  - Satisfies clarified `FR-008` ("two-column desktop workspace with sticky task form alongside filters and task list; stacks vertically on mobile/tablet").
  - Preserves all existing DOM test hooks and responsive assertions (`overflow-x-hidden` on root, `grid-cols-2 lg:grid-cols-4` on `DashboardStats`, `grid-cols-1 md:grid-cols-2` on `TaskList`, `TaskForm` always mounted for immediate typing).

## 5. Reusable Loading Skeleton & UI State Primitives

- **Decision**: Create reusable themed UI state and surface primitives under `src/components/ui/` (or `src/components/`):
  - `TaskSkeleton.jsx` (or `LoadingSkeleton.jsx`): Accessible `aria-busy="true"` / `role="status"` animated shimmer/pulse placeholder cards matching `DashboardStats` / `TaskCard` geometry in both Light and Dark tokens.
  - `useTasks.js` exposes `isLoading` (defaulting to `false` for synchronous `localStorage` initialization so zero artificial delay breaks existing tests, while supporting `isLoading` injection/override for loading-state rendering and future async storage).
  - Consistent `EmptyState` styling inside `TaskList.jsx` for zero tasks vs. zero filter matches.
- **Rationale**:
  - Satisfies clarified `FR-009` ("reusable themed loading skeleton without artificial startup delays") and Constitution Principle V (`Reusable Components`).

## 6. Contrast & Accessibility Verification

- **Decision**: Select Light and Dark token pairs targeting WCAG AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text, icons, and borders/focus rings) — e.g., Light background `#F8FAFC` / surface `#FFFFFF` / primary text `#0F172A` / secondary text `#475569` / accent `#4F46E5`; Dark background `#090D16` / surface `#111827` / elevated `#1E293B` / primary text `#F8FAFC` / secondary text `#94A3B8` / accent `#6366F1` (with high-contrast text `#FFFFFF` or `#818CF8` depending on foreground/background role).
- **Rationale**:
  - Ensures comfortable readability in prolonged student study sessions in both themes (`FR-011`, `SC-005`) and provides clear, non-clipped keyboard focus rings (`focus-visible:ring-2`).
