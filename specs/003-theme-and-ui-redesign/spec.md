# Feature Specification: Light and Dark Mode + Frontend Redesign

**Feature Branch**: `003-theme-and-ui-redesign`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Create a new feature specification for Light and Dark Mode + Frontend Redesign (`003-theme-and-ui-redesign`) for the existing React 19, Vite, JavaScript ES6+, and Tailwind CSS Student-Task-Manager application, preserving all existing functionality and tests."

## Clarifications

### Session 2026-12-01

- Q: Which user interface control should be placed in the application header for switching between Light, Dark, and System theme modes? → A: A compact 3-option segmented control (`Light`, `Dark`, `System` buttons visible side-by-side).
- Q: What desktop layout structure should the redesigned SaaS dashboard use? → A: Two-column desktop workspace with a sticky task creation/edit panel alongside the search/filter bar and task list, stacking vertically on mobile and tablet viewports.
- Q: How should the loading state work with local browser storage, and what scope is expected for future AI Assistant theme support? → A: Provide a reusable themed loading skeleton state (`isLoading` support without adding artificial startup delays to synchronous browser storage) and keep future AI Assistant support scoped to shared design tokens and reusable UI primitives only (no placeholder AI panel).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Three-Mode Theme Switching & Persistence (Priority: P1)

A student selects their preferred visual appearance—**Light Mode**, **Dark Mode**, or **System Mode**—directly from the application header, sees the entire dashboard update immediately, and keeps their chosen mode across browser refreshes (with System Mode automatically tracking operating system color-scheme changes).

**Why this priority**: Supporting all three theme modes with zero-flash persistence and clean separation from task data is the core behavioral requirement of this feature.

**Independent Test**: Open the app with cleared theme storage (verifying System Mode defaults to OS preference), switch sequentially across Light, Dark, and System modes from the header, refresh the page to confirm persistence of the chosen mode, change simulated OS preference while in System Mode to verify live updates, and confirm stored tasks remain untouched.

**Acceptance Scenarios**:

1. **Given** the student has no saved theme preference, **When** they open the application, **Then** System Mode is active and the rendered appearance matches their operating system color preference without a flash of the wrong theme.
2. **Given** the student uses the theme control in the header, **When** they select **Light**, **Dark**, or **System**, **Then** the interface updates immediately across all visible components and the chosen mode is saved in browser storage separately from task records.
3. **Given** the student previously selected **Dark** (or **Light**) and saved tasks exist, **When** they refresh the page, **Then** the application renders directly in the saved theme on initial paint with no visual flicker and all saved tasks remain intact.
4. **Given** the student has **System** mode active, **When** their operating system switches between light and dark appearance, **Then** the application updates its appearance automatically to match without requiring a page reload.

---

### User Story 2 - Modern SaaS Dashboard Redesign & Unified Design System (Priority: P1)

A student uses a polished, modern SaaS-style task dashboard featuring consistent typography, balanced spacing, cohesive Light and Dark color palettes, elevated cards, clear visual hierarchy, and unified reusable UI components powered by semantic design tokens.

**Why this priority**: The visual redesign elevates usability, readability, and component consistency across the entire application while establishing reusable design tokens for future interfaces (including the future AI Assistant).

**Independent Test**: Inspect all dashboard sections (header, feedback banner, summary stats, task form, search/filter bar, task cards, empty/loading states) in both Light and Dark themes to verify consistent design tokens, clear visual hierarchy, high text/control contrast, and single-component reuse (no duplicate light/dark components).

**Acceptance Scenarios**:

1. **Given** the student views the redesigned dashboard in Light Mode, **When** scanning the header, summary cards, task form, filter bar, and task cards, **Then** surfaces, borders, shadows, typography, accents, and semantic badges follow a consistent, modern SaaS visual hierarchy.
2. **Given** the student switches to Dark Mode, **When** viewing the exact same sections, **Then** every surface, text level, border, shadow, focus ring, and status indicator adapts smoothly with clear contrast and zero unstyled light-mode remnants.
3. **Given** a developer or future feature (such as the planned AI Assistant interface) adds new UI panels, **When** using the shared design tokens and reusable UI primitives, **Then** those panels inherit consistent Light and Dark styling automatically.

---

### User Story 3 - Preserved Task Workflows & Enhanced UI States in Both Themes (Priority: P2)

A student creates, edits, completes/reopens, deletes, searches, and filters tasks, views live dashboard statistics and overdue badges, and sees clear empty, loading, success, and error states with 100% parity across Light and Dark themes.

**Why this priority**: Preserving every existing capability and automated test guarantee ensures the redesign improves visual quality without regressing core student workflows.

**Independent Test**: Execute full task CRUD, inline validation errors, two-step delete confirmation, status/priority filtering, title search, overdue counting, and `localStorage` persistence flows in both Light and Dark modes, verifying identical behavior and readable feedback/empty/loading states.

**Acceptance Scenarios**:

1. **Given** the student is in either Light Mode or Dark Mode, **When** they create, edit, cancel edit, complete/reopen, or confirm-delete a task, **Then** all validations, state updates, dashboard counts, overdue indicators, and `localStorage` task persistence behave identically to the existing application.
2. **Given** the student submits an invalid form (such as an empty title) or triggers a storage error, **When** validation or error feedback renders in either theme, **Then** inline field errors and alert/success banners remain high-contrast and clearly readable.
3. **Given** the task list is empty, filtered to zero matches, or in a loading state, **When** viewing the task workspace in either theme, **Then** dedicated, clearly styled empty or loading states are presented with actionable guidance.

---

### User Story 4 - Accessible, Responsive Multi-Viewport Experience (Priority: P2)

A student navigates and operates the redesigned application and header theme control comfortably via keyboard, screen reader, mouse, or touch across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) screens in both themes.

**Why this priority**: Students switch between phones and laptops throughout the day; accessibility and responsiveness in both themes are non-negotiable constitution principles.

**Independent Test**: Operate all controls including the header theme selector via keyboard navigation (`Tab`, `Enter`/`Space`, arrow keys where applicable) and verify layout alignment, contrast, touch target spacing, and zero horizontal overflow across `375px`, `768px`, and `1280px` viewports in both themes.

**Acceptance Scenarios**:

1. **Given** the student opens the redesigned dashboard on a `375px` mobile screen in either theme, **When** switching themes, filling out the task form, filtering tasks, and interacting with task cards, **Then** all elements stack cleanly with zero horizontal overflow and comfortable tap targets.
2. **Given** the student navigates exclusively with a keyboard, **When** tabbing through the header theme selector, forms, filters, and task actions in Light or Dark Mode, **Then** every interactive control has a visible, high-contrast focus ring and descriptive accessible label.

---

### Edge Cases

- **Corrupted or Unsupported Theme Value in Storage**: If `localStorage` contains an unrecognized value (e.g., `"high-contrast"` or malformed text) under the theme preference key, the application ignores the invalid value, falls back to `System` mode, and does not crash or touch task data.
- **Browser Storage Disabled or Quota Exceeded**: If reading or writing theme preference fails, theme switching still works in memory for the active session without throwing errors or blocking task management.
- **Live OS Theme Change While Overridden**: If the student explicitly chose `Light` or `Dark`, changing the OS preference MUST NOT override their explicit choice; OS preference changes only affect the UI when `System` mode is selected.
- **Task Storage Independence**: Clearing task data does not reset the user's theme preference, and switching or resetting theme preference never alters or deletes saved tasks.
- **Long Content & Badge Wrapping**: Long task titles, descriptions, and multiple status/priority/overdue badges wrap cleanly within redesigned task cards in both themes at narrow mobile widths without overflowing.
- **Pre-Hydration Paint**: Rapidly refreshing the page while `Dark` (or `System` with dark OS) is active renders the dark background and theme class immediately before React mounts, preventing a white flash.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support three distinct theme modes: `Light`, `Dark`, and `System`.
- **FR-002**: System MUST provide an accessible 3-option segmented control (`Light`, `Dark`, `System` buttons visible side-by-side with clear active state) in the application header allowing single-click selection among all three theme modes.
- **FR-003**: System MUST default to `System` mode when no valid saved theme preference exists, resolve `System` mode to the operating system's current color scheme, and update automatically if the OS color scheme changes while `System` mode is active.
- **FR-004**: System MUST persist the user's selected theme mode (`Light`, `Dark`, or `System`) in persistent browser storage separately from student task data, and restore the persisted mode across page refreshes.
- **FR-005**: System MUST apply the resolved theme before initial content paint on page load or refresh so users do not see a flash of the wrong theme.
- **FR-006**: System MUST define a reusable semantic design token system covering background colors, surface/card colors, primary and secondary text colors, borders, accent colors, semantic state colors (success, warning, error), shadows, and focus rings for both Light and Dark themes.
- **FR-007**: System MUST apply the active theme and design tokens consistently across all components using single, reusable themed components (never duplicating components separately for Light and Dark modes).
- **FR-008**: System MUST redesign the frontend into a cohesive, modern SaaS-style student productivity interface using a two-column desktop workspace (sticky task creation/editing panel alongside the search/filter toolbar and task cards, stacking vertically on mobile and tablet) with upgraded summary cards, task cards, buttons, inputs, and header navigation.
- **FR-009**: System MUST provide properly styled empty, loading (via a reusable themed loading skeleton state without artificial delays on synchronous local storage), success, and error states across both themes, and expose shared semantic design tokens and reusable UI primitives so future interfaces (including the future AI Assistant interface) inherit theme support automatically without adding speculative placeholder panels now.
- **FR-010**: System MUST preserve all existing functional behaviors and validations from feature `001-student-task-manager`—including creating tasks (required title, optional description/due date, default `Medium` priority), editing/canceling edits, two-step inline delete confirmation, completing/reopening tasks, dashboard statistics, calendar-date overdue calculation, status/priority filtering, title search, feedback banners, and browser task persistence—without breaking existing automated tests.
- **FR-011**: System MUST ensure adequate color contrast (`>= 4.5:1` for normal body text and `>= 3:1` for large headings, icons, and UI control boundaries) across both Light and Dark themes.
- **FR-012**: System MUST use semantic HTML landmarks, descriptive accessible labels, and visible keyboard focus indicators across the header theme selector and all redesigned controls.
- **FR-013**: System MUST maintain full responsive usability with zero horizontal overflow across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) viewports in both themes.
- **FR-014**: System MUST build cleanly on the existing application styling and component architecture with reusable theme management logic and without introducing unnecessary external UI or theming dependencies.

### Key Entities *(include if feature involves data)*

- **ThemePreference**: User's chosen appearance setting (`Light`, `Dark`, or `System`), defaulting to `System` and persisted independently of student tasks.
- **ResolvedTheme**: Active visual mode (`Light` or `Dark`) derived from `ThemePreference` and the operating system's color-scheme preference.
- **DesignTokens**: Semantic visual palette tokens (backgrounds, surfaces/cards, primary/secondary text, borders, accents, success/warning/error states, shadows, focus rings) defined for both resolved themes and reusable across current and future components.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can switch between `Light`, `Dark`, and `System` modes in 1–2 clicks or keystrokes from the header, with 100% of visible dashboard sections updating immediately.
- **SC-002**: 100% of browser page reloads restore the saved theme preference (`Light`, `Dark`, or `System`) prior to visible content paint with zero wrong-theme flash and zero impact on saved task records.
- **SC-003**: While in `System` mode, 100% of simulated or real OS color-scheme transitions update the active theme immediately without page refresh.
- **SC-004**: 100% of existing Student Task Manager workflows (create, edit, delete, complete/reopen, filter, search, dashboard stats, overdue calculation, and validation) pass automated verification in both Light and Dark themes with zero regressions to existing tests.
- **SC-005**: 100% of redesigned text, badges, form controls, and focus indicators satisfy accessible contrast thresholds (`>= 4.5:1` normal text, `>= 3:1` UI/large text) and remain fully usable with zero horizontal scrolling across `375px`, `768px`, and `1280px` viewports in both themes.
- **SC-006**: Theme management and design tokens are implemented with zero component duplication between Light and Dark modes and zero unnecessary third-party UI libraries added.

## Assumptions

- The existing application stack (`React 19`, `Vite`, `JavaScript ES6+`, `Tailwind CSS v4`, `Vitest`, `React Testing Library`) and task storage key (`student_task_manager_tasks_v1`) remain unchanged.
- Theme preference uses its own dedicated `localStorage` key (`student_task_manager_theme_v1`) so existing user theme data or task data are never conflated.
- Existing tests in `tests/unit/` and `tests/integration/` remain valid or are expanded cleanly without breaking existing assertions on task functionality.
- No backend, user authentication, or paid/premium theme tiers are involved; this remains a single-user educational demo aligned with the project Constitution (`v2.0.0`).
