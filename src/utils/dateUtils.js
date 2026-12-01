/**
 * Format a Date object into a local calendar ISO string (YYYY-MM-DD).
 * Uses local year/month/day fields to prevent UTC midnight timezone drift.
 *
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getTodayLocalISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Verify that a string is a real calendar date in YYYY-MM-DD format.
 *
 * @param {string} dateString
 * @returns {boolean}
 */
export function isValidCalendarDate(dateString) {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Determine whether a task is overdue using local calendar-date comparison.
 * Only Pending tasks with a dueDate strictly earlier than todayISO are overdue.
 *
 * @param {{ status?: string, dueDate?: string }} task
 * @param {string} [todayISO=getTodayLocalISO()]
 * @returns {boolean}
 */
export function isTaskOverdue(task, todayISO = getTodayLocalISO()) {
  if (!task || task.status !== 'Pending' || !task.dueDate) {
    return false;
  }

  return task.dueDate < todayISO;
}
