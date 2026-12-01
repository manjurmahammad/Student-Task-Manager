import { getTodayLocalISO, isTaskOverdue } from './dateUtils.js';

/**
 * Compute live dashboard summary counts from the full tasks array.
 *
 * @param {Array<object>} [tasks=[]]
 * @param {string} [todayISO=getTodayLocalISO()]
 * @returns {{ total: number, pending: number, completed: number, overdue: number }}
 */
export function computeDashboardStats(tasks = [], todayISO = getTodayLocalISO()) {
  let pending = 0;
  let completed = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.status === 'Completed') {
      completed += 1;
    } else {
      pending += 1;
      if (isTaskOverdue(task, todayISO)) {
        overdue += 1;
      }
    }
  }

  return {
    total: tasks.length,
    pending,
    completed,
    overdue,
  };
}

/**
 * Filter tasks by status, priority, and case-insensitive title search using logical AND.
 *
 * @param {Array<object>} [tasks=[]]
 * @param {{ status?: string, priority?: string, searchQuery?: string }} [filters={}]
 * @returns {Array<object>}
 */
export function filterTasks(tasks = [], filters = {}) {
  const status = filters.status || 'All';
  const priority = filters.priority || 'All';
  const normalizedQuery =
    typeof filters.searchQuery === 'string' ? filters.searchQuery.trim().toLowerCase() : '';

  return tasks.filter((task) => {
    if (status !== 'All' && task.status !== status) {
      return false;
    }
    if (priority !== 'All' && task.priority !== priority) {
      return false;
    }
    if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });
}
