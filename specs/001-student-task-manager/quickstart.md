# Quickstart & Validation Guide: Student Task Manager

**Feature**: `001-student-task-manager`  
**Date**: 2026-11-30  
**Related Docs**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/spec.md) | [data-model.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/data-model.md) | [task-service-contract.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/001-student-task-manager/contracts/task-service-contract.md)

## 1. Prerequisites

- **Node.js**: v20+ (verified in workspace: `v24.13.0`)
- **npm**: v10+ (verified in workspace: `11.12.1`)
- Modern web browser with `localStorage` enabled (no backend server or database required)

## 2. Planned Project Commands

Once implemented from `tasks.md`:

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Run automated test suite (Vitest + React Testing Library)
npm test

# Build production bundle
npm run build
```

## 3. End-to-End Validation Scenarios

### Scenario 1: Empty State & Task Creation with Defaults
1. Open the app with empty `localStorage`.
2. **Expected**: Dashboard shows `Total: 0`, `Pending: 0`, `Completed: 0`, `Overdue: 0`; task list shows friendly empty state.
3. Submit form with an empty/whitespace-only title (`"   "`).
4. **Expected**: Submission is blocked, inline validation error appears, no task is saved.
5. Submit form with Title `"Read Chapter 4"` only (leaving Description, Priority, and Due Date untouched).
6. **Expected**: Success message appears; task card renders with Priority `Medium`, Status `Pending`, and Dashboard shows `Total: 1`, `Pending: 1`.

### Scenario 2: Edit, Complete, Overdue & Delete Lifecycle
1. Add a task with a past calendar date (e.g., yesterday's `YYYY-MM-DD`) and Priority `High`.
2. **Expected**: Task displays `Overdue` indicator; Dashboard `Overdue` increments to `1`.
3. Edit the task title and save; confirm updated title and success banner appear.
4. Click **Complete** on the overdue task.
5. **Expected**: Status becomes `Completed`, `Overdue` badge disappears, Dashboard updates to `Pending` decreased by 1, `Completed` increased by 1, and `Overdue` becomes `0`.
6. Click **Delete** on a task and confirm deletion.
7. **Expected**: Task is removed, success message appears, and Dashboard `Total` decreases.

### Scenario 3: Filter & Title Search
1. Create tasks spanning `Pending`/`Completed` statuses and `Low`/`Medium`/`High` priorities.
2. Filter by Status `Pending`, then Priority `High`, then type a partial title query in Search.
3. **Expected**: Only tasks matching all active criteria appear; unmatched query shows `"No tasks match your filters"` with a working **Clear Filters** action.

### Scenario 4: Persistence Across Page Refresh
1. With tasks in both `Pending` and `Completed` states, refresh the browser tab (`F5`).
2. **Expected**: All tasks, fields, statuses, and Dashboard counts restore identically from `localStorage` (`student_task_manager_tasks_v1`).

### Scenario 5: Responsive Layout Check
1. Open browser DevTools responsive mode at `375px` (mobile), `768px` (tablet), and `1280px` (desktop).
2. **Expected**: Zero horizontal overflow, readable cards, and all buttons clickable/tappable across every viewport.
