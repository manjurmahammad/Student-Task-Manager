---

description: "Actionable, dependency-ordered task list for Student Task Manager"
---

# Tasks: Student Task Manager

**Input**: Design documents from `/specs/001-student-task-manager/`
**Prerequisites**: [plan.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/plan.md), [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/spec.md), [research.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/research.md), [data-model.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/data-model.md), [task-service-contract.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/contracts/task-service-contract.md), [quickstart.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/quickstart.md)

**Tests**: Automated tests are explicitly required by [plan.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/plan.md) and Constitution Principle IX, so test tasks are included in each user story phase.

**Organization**: Tasks are grouped by user story (`US1`–`US5`) to enable independent implementation, verification, and incremental delivery.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps task to its user story (`[US1]`–`[US5]`) — omitted in Setup, Foundational, and Polish phases
- Every task includes exact target file path(s)

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root (`index.html`, `package.json`, `vite.config.js`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the React + Vite + Tailwind CSS + Vitest project skeleton

- [X] T001 Create project directory structure (`src/components/`, `src/hooks/`, `src/services/`, `src/utils/`, `tests/unit/`, `tests/integration/`) per `specs/001-student-task-manager/plan.md`
- [X] T002 Initialize `package.json` with React, Vite, Tailwind CSS (`@tailwindcss/vite`), Vitest, and React Testing Library dependencies in `package.json`
- [X] T003 [P] Configure Vite, Tailwind CSS plugin, and Vitest `jsdom` environment in `vite.config.js` and `tests/setup.js`
- [X] T004 [P] Create HTML entry shell, Tailwind CSS stylesheet, and React root mount in `index.html`, `src/index.css`, and `src/main.jsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core date/validation/storage utilities, shared layout chrome, and state hook scaffold required before all user stories

**⚠️ CRITICAL**: Complete Phase 2 before starting any user story implementation

- [X] T005 [P] Implement local calendar date helpers (`getTodayLocalISO`, `isValidCalendarDate`) and `isTaskOverdue` referencing `Task.dueDate` and `Task.status` in `specs/001-student-task-manager/data-model.md` in `src/utils/dateUtils.js`
- [X] T006 [P] Implement `validateTaskInput` referencing `TaskInput.title`, `TaskInput.description`, `TaskInput.priority`, `TaskInput.dueDate` and `Task.title`, `Task.description`, `Task.priority`, `Task.dueDate` in `specs/001-student-task-manager/data-model.md` in `src/utils/taskValidation.js`
- [X] T007 Implement isolated `localStorage` service (`loadTasks`, `saveTasks`, `clearTasks`) per `specs/001-student-task-manager/contracts/task-service-contract.md` and `Task.id`, `Task.title`, `Task.description`, `Task.priority`, `Task.dueDate`, `Task.status`, `Task.createdAt`, `Task.updatedAt` in `specs/001-student-task-manager/data-model.md` in `src/services/taskStorage.js`
- [X] T008 [P] Implement `FeedbackBanner` component referencing `FeedbackBanner.type` and `FeedbackBanner.message` in `specs/001-student-task-manager/data-model.md` in `src/components/FeedbackBanner.jsx`
- [X] T009 [P] Implement `Header` component per `specs/001-student-task-manager/contracts/task-service-contract.md` in `src/components/Header.jsx`
- [X] T010 Implement `useTasks` hook scaffold (loading initial tasks via `taskStorage.loadTasks()`, `tasks` state, `feedback` state, `dismissFeedback`) in `src/hooks/useTasks.js`

**Checkpoint**: Foundation ready — user story phases can now proceed in priority order or in parallel where independent

---

## Phase 3: User Story 1 - Create and View Tasks Across Refreshes (Priority: P1) 🎯 MVP

**Goal**: Students can create tasks (required title, optional description/dueDate, priority defaulting to `Medium`), see inline validation and success feedback, view task cards or an empty state, and retain tasks across page refreshes.

**Independent Test**: Open the app with empty storage, verify empty state, confirm whitespace-only title is rejected with an inline error, create a title-only task and a full task, verify cards and success banner appear, remount/refresh, and confirm persistence in `localStorage`.

### Tests for User Story 1

> **NOTE**: Write these tests FIRST and verify they fail before US1 implementation completes

- [X] T011 [P] [US1] Write unit tests for `validateTaskInput` (required trimmed title, whitespace rejection, field bounds, default `Medium` priority, optional `dueDate`) in `tests/unit/taskValidation.test.js`
- [X] T012 [P] [US1] Write unit tests for `taskStorage` (`loadTasks`, `saveTasks`, `clearTasks`, missing key, corrupted JSON recovery, storage errors) in `tests/unit/taskStorage.test.js`
- [X] T013 [P] [US1] Write integration tests for task creation, validation error display, empty-list state, duplicate-submission prevention on rapid repeated form submissions, error `FeedbackBanner` display on simulated `localStorage` read/write failure, and `localStorage` persistence across re-mounts in `tests/integration/App.test.jsx`

### Implementation for User Story 1

- [X] T014 [US1] Implement `addTask` action in `src/hooks/useTasks.js` generating `Task.id`, `Task.status`, `Task.createdAt`, and `Task.updatedAt` per `specs/001-student-task-manager/data-model.md` and persisting via `src/services/taskStorage.js`
- [X] T015 [P] [US1] Implement `TaskForm` create-mode component (title, description, priority, due date, inline validation errors, reset on success, and duplicate-submit guard against rapid repeated submissions) per `specs/001-student-task-manager/contracts/task-service-contract.md` in `src/components/TaskForm.jsx`
- [X] T016 [P] [US1] Implement `TaskCard` display component (title, optional description/due date, priority badge, status indicator) per `specs/001-student-task-manager/contracts/task-service-contract.md` in `src/components/TaskCard.jsx`
- [X] T017 [US1] Implement `TaskList` component rendering `TaskCard` items and zero-tasks empty state in `src/components/TaskList.jsx`
- [X] T018 [US1] Wire `Header`, `FeedbackBanner`, `TaskForm`, and `TaskList` with `useTasks` in `src/App.jsx`

**Checkpoint**: User Story 1 is a functional, persistent, independently testable MVP

---

## Phase 4: User Story 2 - Edit, Complete, and Delete Tasks (Priority: P1)

**Goal**: Students can edit existing tasks (or cancel edits), toggle tasks between `Pending` and `Completed`, and delete tasks safely with inline two-step confirmation.

**Independent Test**: Edit an existing task, reject an invalid empty-title edit, cancel an edit without changing saved data, toggle a task to `Completed` and back to `Pending`, and delete a task via inline confirmation with `localStorage` persistence verified.

### Tests for User Story 2

- [X] T019 [P] [US2] Add integration tests for editing tasks (save, validation rejection, cancel), toggling `Pending`/`Completed` status, and inline delete confirmation (including rapid repeated delete clicks without errors or inconsistent state) in `tests/integration/App.test.jsx`

### Implementation for User Story 2

- [X] T020 [US2] Add `updateTask`, `deleteTask`, `toggleTaskStatus`, `startEditing`, and `cancelEditing` actions updating `Task.status` and `Task.updatedAt` per `specs/001-student-task-manager/data-model.md` in `src/hooks/useTasks.js`
- [X] T021 [US2] Extend `TaskForm` to support editing mode (`editingTask` prefill, save changes, cancel edit button) in `src/components/TaskForm.jsx`
- [X] T022 [US2] Extend `TaskCard` with Complete/Reopen toggle button, Edit button, and inline two-step Delete (`Delete` -> `Confirm` / `Cancel`) controls guarded against rapid repeated delete actions to prevent errors or inconsistent state in `src/components/TaskCard.jsx`
- [X] T023 [US2] Connect edit, toggle, and delete callbacks across `src/App.jsx`, `src/components/TaskList.jsx`, and `src/components/TaskCard.jsx`

**Checkpoint**: Full task CRUD and completion lifecycle works and persists across refreshes

---

## Phase 5: User Story 3 - View Dashboard Summary Statistics (Priority: P2)

**Goal**: Students view live dashboard summary cards for Total, Pending, Completed, and Overdue tasks calculated via local calendar dates.

**Independent Test**: Seed pending, due-today, past-due pending, no-due-date, and completed past-due tasks; verify all 4 counters match exact expectations and update immediately when tasks are created, edited, completed, or deleted.

### Tests for User Story 3

- [X] T024 [P] [US3] Write unit tests for `isTaskOverdue` and `computeDashboardStats` (calendar-date boundaries, due today not overdue, missing `dueDate` not overdue, `Completed` never overdue) in `tests/unit/taskUtils.test.js`
- [X] T025 [P] [US3] Add integration tests verifying `DashboardStats` counters and `Overdue` card indicators update immediately on create, edit, complete, and delete in `tests/integration/App.test.jsx`

### Implementation for User Story 3

- [X] T026 [US3] Implement `computeDashboardStats` returning `DashboardSummary.total`, `DashboardSummary.pending`, `DashboardSummary.completed`, and `DashboardSummary.overdue` per `specs/001-student-task-manager/data-model.md` in `src/utils/taskUtils.js`
- [X] T027 [US3] Derive `stats` via `useMemo` in `src/hooks/useTasks.js` and pass `isOverdue` state from `src/components/TaskList.jsx` to `src/components/TaskCard.jsx`
- [X] T028 [P] [US3] Implement `DashboardStats` 4-card summary component per `specs/001-student-task-manager/contracts/task-service-contract.md` in `src/components/DashboardStats.jsx`
- [X] T029 [US3] Render `DashboardStats` in `src/App.jsx`

**Checkpoint**: Dashboard statistics and overdue indicators accurately mirror live task state

---

## Phase 6: User Story 4 - Filter and Search Tasks (Priority: P2)

**Goal**: Students can filter tasks by status (`All`, `Pending`, `Completed`), priority (`All`, `Low`, `Medium`, `High`), and case-insensitive title search combined with logical AND, plus clear empty-match messaging and filter reset.

**Independent Test**: Apply status filter, priority filter, and title search individually and together; verify matching task cards, `"No tasks match your filters"` empty state, and **Clear Filters** reset behavior.

### Tests for User Story 4

- [X] T030 [P] [US4] Add unit tests for `filterTasks` covering `TaskFilters.status`, `TaskFilters.priority`, `TaskFilters.searchQuery`, and filtering/searching accuracy across 200 sample tasks in `tests/unit/taskUtils.test.js`
- [X] T031 [P] [US4] Add integration tests for status filters, priority filters, title search, combined filtering, empty-match message, and Clear Filters button in `tests/integration/App.test.jsx`

### Implementation for User Story 4

- [X] T032 [US4] Implement `filterTasks` pure helper referencing `TaskFilters.status`, `TaskFilters.priority`, and `TaskFilters.searchQuery` in `specs/001-student-task-manager/data-model.md` in `src/utils/taskUtils.js`
- [X] T033 [US4] Add `filters`, `filteredTasks`, `setStatusFilter`, `setPriorityFilter`, `setSearchQuery`, and `clearFilters` to `src/hooks/useTasks.js`
- [X] T034 [P] [US4] Implement `TaskFilters` component (status controls, priority select, title search input, clear button) per `specs/001-student-task-manager/contracts/task-service-contract.md` in `src/components/TaskFilters.jsx`
- [X] T035 [US4] Update `TaskList` with empty-filter state (`hasActiveFilters` + `onClearFilters`) and connect `TaskFilters` in `src/components/TaskList.jsx` and `src/App.jsx`

**Checkpoint**: Task organization (status filter, priority filter, title search) works independently and alongside dashboard stats

---

## Phase 7: User Story 5 - Responsive and Accessible Navigation Experience (Priority: P3)

**Goal**: All dashboard stats, forms, filters, and task cards adapt cleanly across mobile (`375px`), tablet (`768px`), and desktop (`1280px`) viewports with proper accessibility attributes and zero horizontal overflow.

**Independent Test**: Inspect responsive layout classes, form labels/roles, button accessibility, and long-text wrapping in automated tests and across mobile/tablet/desktop viewports.

### Tests for User Story 5

- [X] T036 [P] [US5] Add integration tests verifying responsive layout utility classes, accessible form labels/roles, working controls, and long-title/description wrapping in `tests/integration/App.test.jsx`

### Implementation for User Story 5

- [X] T037 [US5] Refine mobile-first responsive grids, tap-friendly spacing, keyboard focus rings, and text wrapping (`break-words`) across `src/App.jsx`, `src/components/DashboardStats.jsx`, `src/components/TaskForm.jsx`, `src/components/TaskFilters.jsx`, and `src/components/TaskCard.jsx`

**Checkpoint**: Application is responsive, accessible, and clean across all target screen sizes

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final documentation, verification, and production build checks

- [X] T038 [P] Document project overview, beginner-friendly folder structure, and setup/test commands in `README.md`
- [X] T039 Run full test suite (`npm test`), production build (`npm run build`), and verify end-to-end validation scenarios in `specs/001-student-task-manager/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — starts immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories (`US1`–`US5`)
- **Phase 3 (`US1`, P1)**: Depends on Phase 2 — MVP core create/view/persist flow
- **Phase 4 (`US2`, P1)**: Depends on Phase 3 (`TaskForm`, `TaskCard`, `useTasks`) — extends CRUD lifecycle
- **Phase 5 (`US3`, P2)**: Depends on Phase 3 (`useTasks`, `TaskCard`) — can run in parallel with Phase 4 or right after
- **Phase 6 (`US4`, P2)**: Depends on Phase 3 (`useTasks`, `TaskList`) — can run in parallel with Phase 4/5
- **Phase 7 (`US5`, P3)**: Depends on Phases 3–6 UI components being in place
- **Phase 8 (Polish)**: Depends on all user stories (`US1`–`US5`) being complete

### Parallel Opportunities

- **Phase 1**: `T003` and `T004` can run in parallel after `T002`
- **Phase 2**: `T005`, `T006`, `T008`, `T009` can run in parallel
- **Phase 3 (`US1`)**: Tests `T011`, `T012`, `T013` can run in parallel; UI components `T015` and `T016` can run in parallel
- **Phase 5 (`US3`)**: Tests `T024`, `T025` can run in parallel; `T028` can run in parallel with `T026`
- **Phase 6 (`US4`)**: Tests `T030`, `T031` can run in parallel; `T034` can run in parallel with `T032`

---

## Parallel Example: User Story 1

```text
# Write US1 tests in parallel:
T011 [P] [US1] Unit tests for validateTaskInput in tests/unit/taskValidation.test.js
T012 [P] [US1] Unit tests for taskStorage in tests/unit/taskStorage.test.js
T013 [P] [US1] Integration tests for task creation & persistence in tests/integration/App.test.jsx

# Build independent US1 components in parallel:
T015 [P] [US1] TaskForm component in src/components/TaskForm.jsx
T016 [P] [US1] TaskCard component in src/components/TaskCard.jsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (`T001`–`T004`)
2. Complete Phase 2: Foundational (`T005`–`T010`)
3. Complete Phase 3: User Story 1 (`T011`–`T018`)
4. **STOP and VALIDATE**: Run `npm test` and confirm US1 works end-to-end with `localStorage` persistence

### Incremental Delivery

1. Setup + Foundational → Core utilities and storage contract ready
2. Add User Story 1 → Create/view/persist MVP (`T011`–`T018`)
3. Add User Story 2 → Edit/complete/delete lifecycle (`T019`–`T023`)
4. Add User Story 3 → Live dashboard summary stats & overdue indicators (`T024`–`T029`)
5. Add User Story 4 → Status/priority filters & title search (`T030`–`T035`)
6. Add User Story 5 → Responsive & accessible polish (`T036`–`T037`)
7. Complete Phase 8 → `README.md`, full `npm test`, `npm run build`, and `quickstart.md` validation (`T038`–`T039`)
