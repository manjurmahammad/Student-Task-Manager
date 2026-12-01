const MS_PER_DAY = 24 * 60 * 60 * 1000;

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
 * Convert a valid YYYY-MM-DD string into a UTC midnight timestamp for DST-safe day math.
 *
 * @param {string} dateString
 * @returns {number | null}
 */
function toUtcDayTimestamp(dateString) {
  if (!isValidCalendarDate(dateString)) {
    return null;
  }
  const [year, month, day] = dateString.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

/**
 * Calculate whole calendar days remaining until dueDate (negative when overdue).
 * Returns null if dueDate or todayISO is missing or invalid.
 *
 * @param {string} dueDate
 * @param {string} [todayISO=getTodayLocalISO()]
 * @returns {number | null}
 */
export function getDaysRemaining(dueDate, todayISO = getTodayLocalISO()) {
  const dueTimestamp = toUtcDayTimestamp(dueDate);
  const todayTimestamp = toUtcDayTimestamp(todayISO);

  if (dueTimestamp === null || todayTimestamp === null) {
    return null;
  }

  return Math.round((dueTimestamp - todayTimestamp) / MS_PER_DAY);
}

/**
 * Format a human-readable remaining-days label and warning status for a Pending task.
 *
 * @param {{ status?: string, dueDate?: string }} task
 * @param {string} [todayISO=getTodayLocalISO()]
 * @returns {{ daysRemaining: number, label: string, tone: 'info' | 'warning' | 'danger', isOverdue: boolean, warningMessage: string | null } | null}
 */
export function getDueCountdownInfo(task, todayISO = getTodayLocalISO()) {
  if (!task || task.status === 'Completed' || !task.dueDate) {
    return null;
  }

  const daysRemaining = getDaysRemaining(task.dueDate, todayISO);
  if (daysRemaining === null) {
    return null;
  }

  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    const dayUnit = overdueDays === 1 ? 'day' : 'days';
    return {
      daysRemaining,
      label: `Overdue by ${overdueDays} ${dayUnit}`,
      tone: 'danger',
      isOverdue: true,
      warningMessage: `Warning: Overdue by ${overdueDays} ${dayUnit}. Please complete or reschedule this task.`,
    };
  }

  if (daysRemaining === 0) {
    return {
      daysRemaining: 0,
      label: 'Due today (0 days remaining)',
      tone: 'warning',
      isOverdue: false,
      warningMessage: null,
    };
  }

  const dayUnit = daysRemaining === 1 ? 'day' : 'days';
  return {
    daysRemaining,
    label: `${daysRemaining} ${dayUnit} remaining`,
    tone: daysRemaining === 1 ? 'warning' : 'info',
    isOverdue: false,
    warningMessage: null,
  };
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
