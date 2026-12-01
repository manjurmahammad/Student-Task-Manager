# Feature Specification: Student Task Manager

**Feature Branch**: `001-student-task-manager`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Build a beginner-friendly Student Task Management Web Application."

## Clarifications

### Session 2026-11-30

- Q: Which task fields should be required vs. optional during creation and editing? → A: Title is required; Description is optional; Priority is optional and defaults to `Medium`; Due Date is optional.
- Q: How should overdue tasks be calculated? → A: Calendar-date-based calculation: a task is overdue only when its due date is strictly earlier than today's date (`dueDate < today`) and its status is `Pending`; `Completed` tasks never count as overdue.
- Q: Should data persistence be browser-only using `localStorage` or include a backend service? → A: Use browser `localStorage` for this educational demo with no backend server or database required (Constitution Principle IV amended to explicitly allow `localStorage`-only persistence behind an isolated service layer).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and View Tasks Across Refreshes (Priority: P1)

A school or college student opens the Student Task Manager to add homework, assignments, or study tasks with a required title and optional description, priority (`Low`, `Medium`, `High`, defaulting to `Medium`), and due date, and expects their tasks to stay saved even after refreshing the page.

**Why this priority**: Creating and viewing persistent tasks is the foundational value of a task manager; without it, no other dashboard, organization, or completion feature has data to operate on.

**Independent Test**: Open the application with no existing tasks, submit a new task with only a title (verifying `Medium` default priority) and another with all fields filled, verify success messages and task cards appear, refresh the page, and confirm both tasks remain visible with identical details.

**Acceptance Scenarios**:

1. **Given** the student has no saved tasks, **When** they open the application, **Then** they see a clear empty-state message inviting them to create their first task instead of a blank screen.
2. **Given** the student is on the task creation form, **When** they enter a valid title (with optional description, priority, and due date; priority defaulting to `Medium` if omitted) and submit, **Then** the task is saved, a success message is displayed, the form resets cleanly, and the task appears in the task list as a task card.
3. **Given** the student attempts to submit a task with an empty or whitespace-only title, **When** they click save, **Then** the submission is blocked, no task is saved, and a clear error message explains that a task title is required.
4. **Given** the student has created one or more tasks, **When** they refresh the browser page, **Then** all previously saved tasks are restored and displayed accurately.

---

### User Story 2 - Edit, Complete, and Delete Tasks (Priority: P1)

A student updates an existing task when assignment details or deadlines change, marks tasks as completed when finished, and deletes tasks they no longer need.

**Why this priority**: Managing the full lifecycle of a task (update, complete, delete) is essential for daily task tracking and keeps the task list accurate over time.

**Independent Test**: With an existing pending task, edit its title/priority/due date, mark it completed, toggle it back or keep it completed, and delete another task, confirming accurate visual status changes, feedback messages, and persistence after refresh.

**Acceptance Scenarios**:

1. **Given** an existing task card, **When** the student chooses to edit it, modifies valid fields, and saves, **Then** the updated task details appear immediately, a success message is shown, and changes persist after page refresh.
2. **Given** an existing task is being edited, **When** the student clears the title to empty or whitespace-only and attempts to save, **Then** the edit is rejected with a clear validation error message and the previous valid title is preserved.
3. **Given** an existing pending task, **When** the student marks it as completed, **Then** its visual status indicator updates to completed, a confirmation message appears, and the completed state persists after page refresh.
4. **Given** an existing task, **When** the student deletes it (and confirms deletion if prompted), **Then** the task is removed from the list, a success message is displayed, and it remains absent after page refresh.

---

### User Story 3 - View Dashboard Summary Statistics (Priority: P2)

A student glances at the top-level dashboard to see at a glance how many total, pending, completed, and overdue tasks they currently have.

**Why this priority**: Dashboard statistics give students immediate awareness of workload and urgent deadlines without manually counting task cards.

**Independent Test**: Create a mix of pending, completed, and past-due tasks, verify all four dashboard counters match exact expected counts, then complete or delete a task and confirm the counters update immediately.

**Acceptance Scenarios**:

1. **Given** the student has zero tasks, **When** viewing the dashboard, **Then** Total, Pending, Completed, and Overdue counts all display `0`.
2. **Given** the student has a mix of pending, completed, and past-due pending tasks, **When** viewing the dashboard, **Then** Total equals all tasks, Pending equals incomplete tasks, Completed equals finished tasks, and Overdue equals `Pending` tasks whose calendar due date is strictly earlier than today (excluding tasks without a due date, tasks due today or later, and `Completed` tasks).
3. **Given** the student adds, completes, edits the due date of, or deletes a task, **When** the action succeeds, **Then** all affected dashboard counters update immediately without requiring a page reload.

---

### User Story 4 - Filter and Search Tasks (Priority: P2)

A student narrows down their task list by completion status (`All`, `Pending`, `Completed`), priority (`All`, `Low`, `Medium`, `High`), and title search so they can focus on specific assignments.

**Why this priority**: Once a student accumulates multiple assignments, filtering and searching prevent overwhelm and help locate specific tasks quickly.

**Independent Test**: Populate tasks across different statuses, priorities, and titles; apply status filters, priority filters, and title search queries individually and together; verify matching task cards and empty-match feedback.

**Acceptance Scenarios**:

1. **Given** tasks with both pending and completed statuses exist, **When** the student selects the `Pending` or `Completed` filter, **Then** only tasks matching that status are shown, while `All` shows every task.
2. **Given** tasks with `Low`, `Medium`, and `High` priorities exist, **When** the student selects a specific priority filter, **Then** only tasks of that priority are shown.
3. **Given** multiple tasks exist, **When** the student types text into the title search input, **Then** only tasks whose titles match the search text (case-insensitive) are displayed.
4. **Given** active filters or search text match zero tasks, **When** viewing the task list, **Then** a helpful empty-results message informs the student no matching tasks were found and allows them to clear filters easily.

---

### User Story 5 - Responsive and Accessible Navigation Experience (Priority: P3)

A student accesses the task manager from either a laptop/desktop monitor or a smartphone/tablet and expects clean layout, readable task cards, and working controls on any screen size.

**Why this priority**: Students regularly check assignments on phones between classes and on laptops while studying; responsiveness ensures usability everywhere.

**Independent Test**: View and operate the dashboard, task creation/edit form, filters, and task cards at mobile (375px), tablet (768px), and desktop (1280px) viewport widths, verifying all buttons work and no horizontal scrolling occurs.

**Acceptance Scenarios**:

1. **Given** the student opens the app on a small mobile screen (375px wide), **When** navigating, creating a task, filtering, and reading task cards, **Then** all content stacks cleanly with zero horizontal overflow and all buttons remain easy to tap.
2. **Given** the student opens the app on a desktop screen (1280px wide), **When** viewing the dashboard and task grid/list, **Then** dashboard stats, filters, and task cards utilize available space cleanly with clear visual hierarchy.

---

### Edge Cases

- **Empty Task List**: When zero tasks are stored, the dashboard shows `0` for all counters and the task area shows a friendly empty state rather than broken or blank containers.
- **Empty Search/Filter Results**: When tasks exist in storage but none match the active status, priority, or title search combination, the UI distinguishes this ("No tasks match your filters") from having zero tasks overall and offers a quick reset action.
- **Whitespace-Only Inputs**: Titles consisting solely of spaces or tabs are treated as empty and rejected with an inline validation error.
- **Long Text Input**: Very long task titles or descriptions wrap cleanly inside task cards without breaking layout alignment or overflowing horizontally.
- **Storage Unavailable or Corrupted**: If browser storage fails, is disabled, or contains corrupted task data, the application handles the error gracefully, displays a clear error message to the student, and avoids crashing.
- **Rapid or Repeated Actions**: Double-clicking a create, save, or delete button does not create duplicate tasks or trigger unhandled errors.
- **Overdue Boundary & Optional Due Dates**: Tasks without a due date or due today (`dueDate >= today`) are never marked overdue; only `Pending` tasks with a calendar due date strictly earlier than today (`dueDate < today`) are marked overdue.
- **Overdue vs. Completed**: Completing an overdue task immediately removes it from the Overdue count so `Completed` tasks are never flagged or counted as overdue.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a student to create a new task with a required title and optional description, priority (`Low`, `Medium`, `High`; defaulting to `Medium`), and due date.
- **FR-002**: System MUST validate required inputs before saving and MUST prevent creating or updating a task with an empty or whitespace-only title.
- **FR-003**: System MUST allow saving a task when only Title is provided, defaulting Priority to `Medium` and treating Description and Due Date as optional.
- **FR-004**: System MUST allow a student to edit an existing task's title, description, priority, and due date (including clearing optional description or due date), and cancel an edit without altering saved task data.
- **FR-005**: System MUST allow a student to delete an existing task and protect against accidental loss via confirmation or clear feedback.
- **FR-006**: System MUST allow a student to mark a pending task as completed and toggle a completed task back to pending.
- **FR-007**: System MUST display tasks as clear, scannable task cards showing title, description (when provided), priority indicator, due date (when provided), and status indicator (Pending, Completed, Overdue).
- **FR-008**: System MUST display dashboard summary statistics showing accurate counts for Total tasks, Pending tasks, Completed tasks, and Overdue tasks, updating immediately whenever tasks change.
- **FR-009**: System MUST classify a task as overdue using calendar-date comparison only when its status is `Pending` and its due date is strictly earlier than today's local calendar date (`dueDate < today`); tasks without a due date, tasks due today or later, and `Completed` tasks MUST NOT count as overdue.
- **FR-010**: System MUST allow a student to view all tasks and filter tasks by status (`All`, `Pending`, `Completed`), filter by priority (`All`, `Low`, `Medium`, `High`), and search tasks by title (case-insensitive partial match), with active filters and search combining together.
- **FR-011**: System MUST display distinct, helpful empty-state messages when the task list has no tasks at all and when active filters/search return no matching tasks.
- **FR-012**: System MUST display clear, human-readable success messages after completing actions (create, edit, complete, delete) and clear error messages when validation or storage operations fail.
- **FR-013**: System MUST persist all tasks in browser `localStorage` so tasks remain intact across page refreshes, operating as a browser-only educational demo with no backend server or database required.
- **FR-014**: System MUST provide a clean, responsive user interface with working navigation and interactive controls across mobile, tablet, and desktop viewports.
- **FR-015**: System MUST operate strictly as a single-user educational demo without user accounts, login, registration, payment features, or extraneous complexity.

### Key Entities *(include if feature involves data)*

- **Task**: Represents a single student homework item, assignment, or to-do entry. Key attributes: unique identifier, title (required), description (optional), priority (`Low`, `Medium`, `High`; defaults to `Medium`), due date (optional calendar date), completion status (`Pending` or `Completed`), created timestamp, and last-updated timestamp.
- **Dashboard Summary**: Represents derived real-time task counts calculated from the student's stored tasks: total count, pending count, completed count, and overdue count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A student can create, edit, mark completed, filter/search, and delete a task on their first visit in under 2 minutes without external documentation.
- **SC-002**: 100% of invalid task submissions (such as empty or whitespace-only titles) are prevented before saving and display an understandable error message.
- **SC-003**: 100% of dashboard summary counts (Total, Pending, Completed, Overdue) stay synchronized immediately after every task creation, edit, status toggle, or deletion.
- **SC-004**: 100% of saved tasks and their statuses remain intact and visible immediately after refreshing or reopening the page.
- **SC-005**: Filtering by status, filtering by priority, and searching by title return accurate matching results immediately (under 1 second for up to 200 tasks).
- **SC-006**: All screens, forms, dashboard cards, and task cards remain usable with zero horizontal scrolling and 100% functional buttons across mobile (375px), tablet (768px), and desktop (1280px) viewports.

## Assumptions

- The application serves a single student in their local browser using `localStorage`; multi-user collaboration, user authentication, backend databases, cloud sync, and payment processing are explicitly out of scope.
- Task title search is case-insensitive and matches substrings anywhere in the title.
- Overdue calculations compare local calendar dates (`YYYY-MM-DD`) so a task due today is still on time until the next calendar day.
- Once a task is marked `Completed`, it is no longer counted as `Pending` or `Overdue` on the dashboard, even if its due date is in the past.
- All visible buttons and interactive controls perform working actions (no placeholder or non-functional buttons).
