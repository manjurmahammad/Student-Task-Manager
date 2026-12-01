# Implementation Plan: Student Task Manager

**Branch**: `001-student-task-manager` | **Date**: 2026-11-30 | **Spec**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/spec.md)

**Input**: Feature specification from `/specs/001-student-task-manager/spec.md`

## Summary

Build a beginner-friendly, single-user Student Task Manager web application using **React.js (ES6+)**, **Vite**, and **Tailwind CSS**, with browser `localStorage` persistence and no backend server or database. The architecture enforces clean separation of concerns: reusable UI components (`src/components/`), centralized state management in a custom hook (`src/hooks/useTasks.js`), pure validation/domain utilities (`src/utils/`), and an isolated persistence service (`src/services/taskStorage.js`), verified by an automated **Vitest + React Testing Library** test suite covering all functional requirements and responsive layouts.

## Technical Context

**Language/Version**: JavaScript (ES6+), React 19, HTML5, CSS3  
**Primary Dependencies**: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`  
**Storage**: Browser `localStorage` (`student_task_manager_tasks_v1`) via isolated service layer (`No backend`, `No database`)  
**Testing**: Vitest, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`  
**Target Platform**: Modern desktop and mobile web browsers (Chrome, Edge, Firefox, Safari)  
**Project Type**: Single-project client-side web application (`Vite + React`)  
**Performance Goals**: Instant UI updates and filtering (<100ms for typical student workloads up to 200 tasks; meets `SC-005` <1s target)  
**Constraints**: Browser-only persistence; zero authentication/payments; responsive from `375px` mobile to `1280px+` desktop without horizontal overflow; beginner-friendly readable JS (no TypeScript)  
**Scale/Scope**: Single-user educational demo, 1 main dashboard view, ~7 reusable components, 1 entity (`Task`)

## Constitution Check

*GATE: Checked against `.specify/memory/constitution.md` (v2.0.0) before Phase 0 research and re-checked after Phase 1 design.*

| Principle | Pre-Design Status | Post-Design Status | How Plan Satisfies Principle |
|---|---|---|---|
| **I. Simplicity & Beginner-Friendliness** | PASS | PASS | Standard React + Vite + JS (ES6+) without Redux, TypeScript, or complex build tooling; single-page dashboard flow. |
| **II. Clean & Maintainable Code** | PASS | PASS | Small single-purpose components, pure helper functions in `src/utils/`, clear naming, no duplicated logic. |
| **III. Responsive User Interface** | PASS | PASS | Tailwind CSS mobile-first grid/flex utilities tested across `375px`, `768px`, and `1280px` viewports. |
| **IV. Frontend & Backend Separation** *(v2.0.0)* | PASS | PASS | Amended Constitution v2.0.0 permits `localStorage`-only educational demos behind an isolated service module (`src/services/taskStorage.js`); UI never reads/writes `localStorage` directly. |
| **V. Reusable Components** | PASS | PASS | Modular components (`DashboardStats`, `TaskForm`, `TaskFilters`, `TaskList`, `TaskCard`, `FeedbackBanner`, `Header`) with explicit prop contracts. |
| **VI. Strict Input Validation** | PASS | PASS | Shared `validateTaskInput()` runs both in `TaskForm` (inline UX feedback) and `useTasks`/service boundary (authoritative check); prevents empty/whitespace titles and validates priority/date formats. |
| **VII. Basic Security Practices** | PASS | PASS | React JSX auto-escaping prevents XSS; JSON load sanitizes records; safe user-facing errors hide internal details; no hardcoded secrets. |
| **VIII. Readable & Well-Organized Code** | PASS | PASS | Predictable folder structure (`components/`, `hooks/`, `services/`, `utils/`, `tests/`), clear README setup instructions. |
| **IX. Verification of Important Features** | PASS | PASS | Automated Vitest + RTL tests cover CRUD, status toggles, filters, search, dashboard stats, `localStorage` persistence, overdue calculation, and responsive layout classes. |
| **X. Scope Discipline & YAGNI** | PASS | PASS | Zero extra dependencies (no Redux, router, date library, or backend); strictly implements approved `spec.md` scope. |

## Project Structure

### Documentation (this feature)

```text
specs/001-student-task-manager/
├── plan.md                              # This file (/speckit-plan command output)
├── research.md                          # Phase 0 architectural & tooling decisions
├── data-model.md                        # Phase 1 Task entity, states, and storage schema
├── quickstart.md                        # Phase 1 setup & end-to-end validation guide
├── contracts/
│   └── task-service-contract.md         # Phase 1 service, hook, and component contracts
└── tasks.md                             # Phase 2 output (/speckit-tasks command - not created here)
```

### Source Code (repository root)

```text
index.html                               # Vite HTML entry point
package.json                             # Scripts (dev, build, preview, test) & dependencies
vite.config.js                           # Vite + Tailwind + Vitest configuration
README.md                                # Beginner-friendly setup and architecture guide
src/
├── main.jsx                             # React application mount
├── App.jsx                              # Top-level layout wiring useTasks hook to UI components
├── index.css                            # Tailwind CSS entry import and base styles
├── components/
│   ├── Header.jsx                       # App header and summary badge
│   ├── FeedbackBanner.jsx               # Dismissible success & error notification banner
│   ├── DashboardStats.jsx               # 4-card stats grid (Total, Pending, Completed, Overdue)
│   ├── TaskForm.jsx                     # Reusable create/edit task form with inline validation
│   ├── TaskFilters.jsx                  # Status tabs/select, priority filter, title search, clear button
│   ├── TaskList.jsx                     # Task card collection + empty-list / empty-filter states
│   └── TaskCard.jsx                     # Task display card with priority/status/overdue badges & actions
├── hooks/
│   └── useTasks.js                      # Centralized task state, derived stats/filters, & actions
├── services/
│   └── taskStorage.js                   # Isolated browser localStorage read/write/sanitize service
└── utils/
    ├── dateUtils.js                     # Local YYYY-MM-DD calendar date helpers & overdue check
    ├── taskValidation.js                # Shared input validation & defaults (Priority = Medium)
    └── taskUtils.js                     # Filtering, searching, and dashboard stat calculations
tests/
├── setup.js                             # Vitest + jest-dom + localStorage cleanup setup
├── unit/
│   ├── taskStorage.test.js              # localStorage save/load/corrupted JSON/error handling tests
│   ├── taskValidation.test.js           # Required title, whitespace rejection, defaults, date check
│   └── taskUtils.test.js                # Overdue calendar-date rules, filters, search, dashboard stats
└── integration/
    └── App.test.jsx                     # End-to-end UI tests (CRUD, toggle, filters, refresh persistence, responsive classes)
```

**Structure Decision**: Use a clean, single-project React + Vite directory structure at the repository root. Keeping `components/`, `hooks/`, `services/`, and `utils/` directly under `src/` preserves strict separation between presentation, state orchestration, validation/domain rules, and `localStorage` persistence while remaining immediately intuitive to beginners.

## Key Architectural Decisions

1. **Isolated Storage Service (`src/services/taskStorage.js`)**: All `localStorage` interactions live behind `loadTasks()` and `saveTasks()`, returning `{ ok, data, error }` objects rather than throwing raw exceptions into React components. This satisfies amended Constitution Principle IV and allows swapping storage later without touching UI code.
2. **Single Source of Truth in `useTasks` (`src/hooks/useTasks.js`)**: `tasks` is the only persisted array; `filteredTasks` and `stats` (`total`, `pending`, `completed`, `overdue`) are always derived via `useMemo`. Dashboard counts can never drift out of sync with task edits, completions, or deletions.
3. **Timezone-Safe Calendar Overdue Logic (`src/utils/dateUtils.js`)**: Today's date is computed from local `Date` components (`getFullYear()`, `getMonth() + 1`, `getDate()`) into `YYYY-MM-DD` rather than `.toISOString()`, preventing off-by-one-day overdue bugs near midnight in non-UTC timezones. Completed tasks and tasks without due dates are never marked overdue.
4. **Shared Dual-Layer Validation (`src/utils/taskValidation.js`)**: `TaskForm` validates fields for immediate inline messages, and `useTasks` re-runs `validateTaskInput()` before creating/updating state or calling `taskStorage.saveTasks()`, preventing invalid or whitespace-only tasks from ever reaching storage.
5. **Safe Delete Protection**: `TaskCard` requires a simple two-step inline confirmation (e.g., clicking `Delete` reveals `Confirm` / `Cancel` inline, or an explicit confirmation control) rather than `window.confirm()`, making deletion safe, testable in RTL/Vitest, and visually consistent across mobile and desktop.

## Complexity Tracking

No Constitution violations. All 10 principles in `.specify/memory/constitution.md` (`v2.0.0`) are satisfied without workarounds or extra architectural layers.
