# Technical Research: Student Task Manager

**Feature**: `001-student-task-manager`  
**Date**: 2026-11-30  
**Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/spec.md)

## 1. Frontend Stack & Build Tooling

- **Decision**: React.js (ES6+ JavaScript) bundled with Vite, styled with Tailwind CSS.
- **Rationale**:
  - Matches the requested beginner-friendly stack without TypeScript compilation overhead.
  - Vite provides near-instant HMR, clean ESM support, and minimal configuration (`vite.config.js`).
  - Tailwind CSS enables fast, consistent, mobile-first responsive design (`sm:`, `md:`, `lg:`) directly in JSX components without maintaining separate CSS architecture files.
- **Alternatives Considered**:
  - *Create React App (CRA)*: Deprecated/unmaintained and slower build tooling.
  - *TypeScript*: Adds type syntax and config complexity that works against Principle I (beginner-friendly educational demo).
  - *Plain CSS / CSS Modules*: Works, but requires extra files and boilerplate for responsive grids and status badges compared to Tailwind utilities.

## 2. State Management Architecture

- **Decision**: Centralized state management via a custom React hook (`src/hooks/useTasks.js`) backed by React built-in hooks (`useState`, `useEffect`, `useMemo`, `useCallback`), lifted to `App.jsx` and passed down cleanly via props.
- **Rationale**:
  - Keeps state logic in one predictable location without external libraries (Redux, Zustand, MobX), honoring Principle X (Scope Discipline & YAGNI) and Principle I (Simplicity).
  - Derived values (filtered tasks, dashboard counts for Total, Pending, Completed, Overdue) are computed via `useMemo` from the single `tasks` source of truth, guaranteeing dashboard stats can never go out of sync with the task list (`SC-003`).
- **Alternatives Considered**:
  - *Redux Toolkit / Zustand*: Overkill for a single-entity (`Task`), single-user demo application.
  - *React Context API*: Unnecessary for a shallow component tree (`App` -> `DashboardStats`, `TaskForm`, `TaskFilters`, `TaskList` -> `TaskCard`); props keep data flow explicit and easy for beginners to trace.

## 3. Data Persistence & Service Layer Separation

- **Decision**: Isolate all `localStorage` access, JSON serialization, schema validation, and storage error handling inside `src/services/taskStorage.js`. UI components and `useTasks` call service functions (`loadTasks`, `saveTasks`, `clearTasks`) and receive structured result objects (`{ ok, data, error }`).
- **Rationale**:
  - Directly satisfies amended Constitution Principle IV (`Frontend & Backend Separation` v2.0.0) by ensuring UI components never access `window.localStorage` directly.
  - Makes storage operations independently unit-testable and trivially swappable for a REST API in a future lesson without rewriting UI components.
  - Handles corrupted JSON, non-array payloads, and `QuotaExceededError` / disabled storage gracefully without crashing (`FR-012`, Edge Cases).
- **Alternatives Considered**:
  - *Direct `localStorage` calls inside React components*: Violates Constitution Principle IV and scatters error-handling/parsing logic across UI components.
  - *IndexedDB*: Asynchronous API complexity is unnecessary for <= 200 small task objects.

## 4. Calendar-Date Overdue Calculation

- **Decision**: Store `dueDate` as an ISO calendar date string (`YYYY-MM-DD` or `""` when omitted) and compare against the user's current local calendar date string generated from local `Date` fields (`getFullYear()`, `getMonth() + 1`, `getDate()`), implemented as pure helper functions in `src/utils/dateUtils.js`.
- **Rationale**:
  - Using `new Date().toISOString().slice(0, 10)` converts to UTC first, which causes off-by-one-day bugs near midnight in non-UTC timezones (e.g., `UTC+05:30`). Computing local `YYYY-MM-DD` avoids timezone drift completely.
  - Lexicographical comparison (`dueDate < todayLocal`) on `YYYY-MM-DD` strings is exact, fast, and immune to daylight-saving or time-of-day edge cases.
  - Enforces `FR-009`: a task is overdue only when `task.status === 'Pending'` and `Boolean(task.dueDate)` and `task.dueDate < todayLocal`. Completed tasks and tasks without due dates never count as overdue.
- **Alternatives Considered**:
  - *Timestamp (`Date.parse`) comparisons*: Introduces UTC-vs-local midnight mismatches (`"2026-11-30"` parses as UTC midnight while local time may be ahead or behind).
  - *External date libraries (`date-fns`, `dayjs`, `moment`)*: Unnecessary dependency for simple `YYYY-MM-DD` calendar comparisons (Principle X).

## 5. Input Validation & Basic Security

- **Decision**: Implement pure validation helpers in `src/utils/taskValidation.js` shared by `TaskForm` (immediate inline feedback) and `taskService` / `useTasks` (authoritative save-time check).
- **Rationale**:
  - Satisfies Constitution Principle VI (dual-layer validation) and `FR-002`/`FR-003`: trims title whitespace, rejects empty titles, caps maximum reasonable field lengths (e.g., title <= 120 chars, description <= 1000 chars), validates priority against `['Low', 'Medium', 'High']` (defaulting to `'Medium'`), and validates optional `dueDate` format (`YYYY-MM-DD`).
  - Satisfies Constitution Principle VII (Basic Security Practices): all user inputs are rendered via standard React JSX text interpolation (preventing XSS without `dangerouslySetInnerHTML`), stored payloads are sanitized and schema-checked on load, and error messages never expose raw internal stack traces.
- **Alternatives Considered**:
  - *HTML5 `required` attribute alone*: Easily bypassed and lacks consistent cross-browser error messaging and whitespace-only checks.
  - *Schema libraries (`zod`, `yup`)*: Helpful in large apps, but unnecessary dependency overhead for one small entity in a beginner demo.

## 6. Testing Strategy

- **Decision**: Use **Vitest** + **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`) with `jsdom` environment for fast, automated unit, service, hook, and UI integration tests.
- **Rationale**:
  - Vitest integrates natively with Vite (`vite.config.js`) and runs in seconds with zero separate Babel/Webpack configuration.
  - React Testing Library tests real user interactions (typing, selecting filters, clicking complete/edit/delete buttons, verifying toast/alert messages, and confirming `localStorage` persistence across re-mounts).
  - Covers every required test area: task CRUD, completion/pending toggle, priority & status filters, title search, dashboard stats, `localStorage` persistence & corruption handling, calendar-date overdue calculation, and responsive layout structure/breakpoint class assertions.
- **Alternatives Considered**:
  - *Jest*: Requires extra ESM/Vite transformation config compared to Vitest.
  - *Full Playwright E2E suite*: Useful if needed later, but adds heavy browser-binary setup for a local `localStorage` demo; Vitest + RTL already covers full component flows and `localStorage` roundtrips cleanly.
