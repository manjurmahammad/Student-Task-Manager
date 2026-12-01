---

description: "Actionable, dependency-ordered task list for Light and Dark Mode + Frontend Redesign"
---

# Tasks: Light and Dark Mode + Frontend Redesign

**Input**: Design documents from `/specs/003-theme-and-ui-redesign/`
**Prerequisites**: [plan.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/plan.md), [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md), [research.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/research.md), [data-model.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/data-model.md), [theme-and-ui-contract.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/contracts/theme-and-ui-contract.md), [quickstart.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/quickstart.md)

**Tests**: Automated tests are explicitly required by [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md) and [plan.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/plan.md), preserving all existing task tests and expanding coverage for 3-mode theming, OS sync, skeletons, contrast/accessibility, and responsive two-column layout.

**Organization**: Tasks are grouped by user story (`US1`–`US4`) so each increment is independently deliverable and testable.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps task to its user story (`[US1]`–`[US4]`) — omitted in Setup, Foundational, and Polish phases
- Every task specifies exact target file path(s)

## Path Conventions

- **Single project**: `index.html`, `package.json`, `src/`, `tests/` at repository root

---

## Phase 1: Setup (Baseline Verification)

**Purpose**: Confirm baseline dependencies and test setup before modifying theme/UI files

- [X] T001 Verify existing project configuration and baseline passing tests (`npm test`) without modifying domain logic in `package.json` and `vite.config.js`
- [X] T002 [P] Ensure test environment cleanup resets `document.documentElement` theme classes, `colorScheme`, and storage cleanly in `tests/setup.js`

---

## Phase 2: Foundational (Design Tokens & Theme Service Core)

**Purpose**: Semantic CSS design tokens, isolated theme persistence service, and pre-paint anti-flash hydration required before UI story work

**⚠️ CRITICAL**: Complete Phase 2 before starting any user story implementation

- [X] T003 [P] Define Light (`:root`) and Dark (`.dark`) `DesignTokens` custom properties and Tailwind CSS v4 `@theme inline` utility mappings per `specs/003-theme-and-ui-redesign/data-model.md` in `src/index.css`
- [X] T004 [P] Implement isolated `localStorage` theme service (`loadThemePreference`, `saveThemePreference`) referencing `ThemePreference.value` and `ThemePreference.storageKey` in `specs/003-theme-and-ui-redesign/data-model.md` and `specs/003-theme-and-ui-redesign/contracts/theme-and-ui-contract.md` in `src/services/themeStorage.js`
- [X] T005 Update pre-paint anti-flash script and token-backed `<body>` classes supporting `'light'`, `'dark'`, and `'system'` in `index.html`

**Checkpoint**: Semantic design tokens and isolated theme persistence foundation ready

---

## Phase 3: User Story 1 - Three-Mode Theme Switching & Persistence (Priority: P1) 🎯 MVP

**Goal**: Students can switch between `Light`, `Dark`, and `System` modes using a 3-option segmented control in the header, persist their choice in `localStorage` separately from tasks, avoid theme flash on reload, and automatically follow OS color-scheme changes while in `System` mode.

**Independent Test**: Clear theme storage (confirming `System` defaults to OS preference), switch across `Light`, `Dark`, and `System` in the header, verify `localStorage` persistence across remounts, simulate OS `matchMedia` changes in `System` vs. explicit mode, and confirm stored tasks remain untouched.

### Tests for User Story 1

> **NOTE**: Write/update these tests FIRST and verify they fail before US1 implementation completes

- [X] T006 [P] [US1] Write unit tests for `themeStorage` (`loadThemePreference`, `saveThemePreference`, `'system'` default, invalid value fallback, storage exception safety, and isolation from task storage) in `tests/unit/themeStorage.test.js`
- [X] T007 [P] [US1] Update and expand theme integration tests in `tests/integration/App.test.jsx` covering 3-option `ThemeSelector` switching (`Light`/`Dark`/`System`), `localStorage` persistence across remounts, live OS `matchMedia` change events in `System` mode, and explicit override ignoring OS changes

### Implementation for User Story 1

- [X] T008 [US1] Upgrade `useTheme` hook referencing `ThemePreference.value`, `ResolvedTheme.resolvedTheme`, and `ResolvedTheme.isDark` in `specs/003-theme-and-ui-redesign/data-model.md` with live `matchMedia` `'change'` listener and `themeStorage` integration in `src/hooks/useTheme.js`
- [X] T009 [P] [US1] Implement `ThemeSelector` 3-option segmented control (`Light`, `Dark`, `System`) per `specs/003-theme-and-ui-redesign/contracts/theme-and-ui-contract.md` in `src/components/ThemeSelector.jsx`
- [X] T010 [US1] Update `Header` to integrate `ThemeSelector` and semantic token styling in `src/components/Header.jsx`
- [X] T011 [US1] Wire `themePreference` and `setThemePreference` from `useTheme` into `Header` in `src/App.jsx`

**Checkpoint**: Full 3-mode `Light` / `Dark` / `System` switching, OS sync, and zero-flash persistence work independently

---

## Phase 4: User Story 2 - Modern SaaS Dashboard Redesign & Unified Design System (Priority: P1)

**Goal**: Deliver a modern, cohesive SaaS-inspired dashboard redesign using shared semantic design tokens and a two-column desktop workspace (`TaskForm` sticky rail + `TaskFilters`/`TaskList` main workspace) without duplicating components across themes.

**Independent Test**: Render the redesigned dashboard in both Light and Dark modes, verify two-column desktop layout classes (`lg:grid-cols-12`, sticky form panel) and single-column mobile stack, and confirm all components render cleanly from shared tokens with zero component duplication.

### Tests for User Story 2

- [X] T012 [P] [US2] Add integration tests verifying two-column desktop workspace layout classes, sticky task form container, and unified Light/Dark styling across redesigned dashboard sections in `tests/integration/App.test.jsx`

### Implementation for User Story 2

- [X] T013 [P] [US2] Redesign `DashboardStats` with SaaS surface/status tokens, visual accents, and preserved `stat-*` test IDs and grid breakpoints in `src/components/DashboardStats.jsx`
- [X] T014 [P] [US2] Redesign `TaskForm` with SaaS card surface, elevated inputs, clear focus rings, and preserved field IDs, validation, and submit lock in `src/components/TaskForm.jsx`
- [X] T015 [P] [US2] Redesign `TaskFilters` toolbar with modern segmented status tabs, styled priority/search inputs, and clear button in `src/components/TaskFilters.jsx`
- [X] T016 [P] [US2] Redesign `TaskCard` with semantic surface/border/shadow tokens, priority/status/overdue badges, and preserved 2-step delete controls in `src/components/TaskCard.jsx`
- [X] T017 [US2] Upgrade `App.jsx` main workspace to the responsive two-column desktop SaaS grid (`lg:grid-cols-12` sticky left `TaskForm` + right `TaskFilters` and `TaskList`) using `bg-bg` / `text-text-primary` tokens in `src/App.jsx`

**Checkpoint**: Redesigned SaaS dashboard and two-column workspace operate identically in Light and Dark themes

---

## Phase 5: User Story 3 - Preserved Task Workflows & Enhanced UI States in Both Themes (Priority: P2)

**Goal**: Ensure empty, loading (`LoadingSkeleton`), success, and error states render consistently in both themes while preserving 100% of existing task CRUD, validation, filtering, searching, stats, and overdue behaviors.

**Independent Test**: Verify `LoadingSkeleton` renders cleanly when `isLoading` is true, verify `FeedbackBanner` success/error and empty states in both themes, and run full task CRUD, filter, search, stats, and overdue flows while Dark Mode is active.

### Tests for User Story 3

- [X] T018 [P] [US3] Add integration tests for `LoadingSkeleton` rendering (`isLoading` in Light and Dark modes), themed `FeedbackBanner` success/error alerts, empty states, and complete task CRUD/filter/search/overdue parity in Dark Mode in `tests/integration/App.test.jsx`

### Implementation for User Story 3

- [X] T019 [P] [US3] Create reusable `LoadingSkeleton` component (`stats` and `tasks` variants, `role="status"`, `aria-busy="true"`) per `specs/003-theme-and-ui-redesign/contracts/theme-and-ui-contract.md` in `src/components/LoadingSkeleton.jsx`
- [X] T020 [US3] Add `LoadingState.isLoading` (defaulting to `false` for synchronous storage) referencing `specs/003-theme-and-ui-redesign/data-model.md` in `src/hooks/useTasks.js`
- [X] T021 [P] [US3] Redesign `FeedbackBanner` using semantic Light/Dark success and error tokens in `src/components/FeedbackBanner.jsx`
- [X] T022 [US3] Integrate `LoadingSkeleton` into `DashboardStats` and `TaskList` (alongside redesigned empty-list and empty-filter states) and pass `isLoading` from `src/App.jsx` in `src/components/DashboardStats.jsx`, `src/components/TaskList.jsx`, and `src/App.jsx`

**Checkpoint**: All task workflows and empty/loading/success/error states pass cleanly in both themes

---

## Phase 6: User Story 4 - Accessible, Responsive Multi-Viewport Experience (Priority: P2)

**Goal**: Guarantee full keyboard navigation, semantic HTML landmarks, WCAG AA contrast tokens, reduced-motion safety, and responsive mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) behavior in both themes.

**Independent Test**: Inspect keyboard focus attributes, `aria-pressed`/`aria-label`/landmark roles, long-text wrapping, and responsive layout classes across mobile/tablet/desktop in both Light and Dark modes.

### Tests for User Story 4

- [X] T023 [P] [US4] Add integration tests verifying `ThemeSelector` keyboard/ARIA accessibility (`role="group"`, `aria-pressed`, accessible labels, `focus-visible` ring classes), semantic landmarks, and responsive layout/text wrapping in Dark Mode in `tests/integration/App.test.jsx`

### Implementation for User Story 4

- [X] T024 [US4] Audit and refine WCAG contrast token values, `prefers-reduced-motion` rules, keyboard focus rings, and mobile/tablet/desktop spacing across `src/index.css`, `src/components/Header.jsx`, `src/components/ThemeSelector.jsx`, and `src/components/TaskCard.jsx`

**Checkpoint**: Application meets contrast, accessibility, and multi-viewport responsiveness standards in both themes

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation updates and final full-suite verification

- [X] T025 [P] Update `README.md` to document the 3-mode theme system (`Light`/`Dark`/`System`), semantic CSS design tokens, and two-column SaaS layout in `README.md`
- [X] T026 Run full test suite (`npm test`), production build (`npm run build`), and validate all end-to-end scenarios in `specs/003-theme-and-ui-redesign/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Starts immediately (`T001`–`T002`)
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories (`T003`–`T005`)
- **Phase 3 (`US1`, P1 🎯 MVP)**: Depends on Phase 2 (`T006`–`T011`)
- **Phase 4 (`US2`, P1)**: Depends on Phase 2 tokens (`T003`) and `Header` updates from Phase 3 (`T010`–`T011`)
- **Phase 5 (`US3`, P2)**: Depends on Phase 2 tokens (`T003`) and Phase 4 card/stats layout (`T013`, `T017`)
- **Phase 6 (`US4`, P2)**: Depends on Phases 3–5 UI components being in place
- **Phase 7 (Polish)**: Depends on all user stories (`US1`–`US4`) being complete

### Parallel Opportunities

- **Phase 2**: `T003` (`src/index.css`) and `T004` (`src/services/themeStorage.js`) can run in parallel
- **Phase 3 (`US1`)**: Tests `T006` and `T007` can run in parallel; `T009` (`ThemeSelector.jsx`) can run in parallel with `T008` (`useTheme.js`)
- **Phase 4 (`US2`)**: Component redesigns `T013` (`DashboardStats`), `T014` (`TaskForm`), `T015` (`TaskFilters`), and `T016` (`TaskCard`) can all run in parallel
- **Phase 5 (`US3`)**: `T019` (`LoadingSkeleton.jsx`), `T020` (`useTasks.js`), and `T021` (`FeedbackBanner.jsx`) can run in parallel

---

## Parallel Example: User Story 2

```text
# Redesign independent components in parallel once CSS tokens (T003) are ready:
T013 [P] [US2] Redesign DashboardStats in src/components/DashboardStats.jsx
T014 [P] [US2] Redesign TaskForm in src/components/TaskForm.jsx
T015 [P] [US2] Redesign TaskFilters in src/components/TaskFilters.jsx
T016 [P] [US2] Redesign TaskCard in src/components/TaskCard.jsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Baseline verification (`T001`–`T002`)
2. Complete Phase 2: Design tokens, `themeStorage.js`, and `index.html` pre-paint script (`T003`–`T005`)
3. Complete Phase 3: `US1` 3-mode theme switching, OS sync, and `ThemeSelector` (`T006`–`T011`)
4. **STOP and VALIDATE**: Run `npm test` to confirm 3-mode theming and all existing task tests pass

### Incremental Delivery

1. Setup + Foundational → Tokens & theme persistence ready
2. Add `US1` → 3-mode theme switcher + OS `System` sync (`T006`–`T011`)
3. Add `US2` → Two-column SaaS dashboard redesign (`T012`–`T017`)
4. Add `US3` → Reusable `LoadingSkeleton`, feedback/empty states & Dark Mode parity (`T018`–`T022`)
5. Add `US4` → Accessibility, contrast & responsive polish (`T023`–`T024`)
6. Phase 7 → `README.md`, full `npm test`, `npm run build`, and `quickstart.md` verification (`T025`–`T026`)
