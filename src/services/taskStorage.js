import { isValidCalendarDate } from '../utils/dateUtils.js';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  VALID_PRIORITIES,
} from '../utils/taskValidation.js';

export const STORAGE_KEY = 'student_task_manager_tasks_v1';
const VALID_STATUSES = ['Pending', 'Completed'];

const LOAD_ERROR_MESSAGE = 'Unable to load saved tasks from browser storage.';
const SAVE_ERROR_MESSAGE = 'Unable to save tasks to browser storage.';
const CLEAR_ERROR_MESSAGE = 'Unable to clear saved tasks from browser storage.';

/**
 * Normalize and validate a persisted task record so malformed items do not crash the UI.
 *
 * @param {unknown} raw
 * @returns {object | null}
 */
function sanitizeStoredTask(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';

  if (!id || !title || title.length > MAX_TITLE_LENGTH) {
    return null;
  }

  const rawDescription = typeof raw.description === 'string' ? raw.description.trim() : '';
  const description = rawDescription.slice(0, MAX_DESCRIPTION_LENGTH);
  const priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';
  const rawDueDate = typeof raw.dueDate === 'string' ? raw.dueDate.trim() : '';
  const dueDate = rawDueDate && isValidCalendarDate(rawDueDate) ? rawDueDate : '';
  const status = VALID_STATUSES.includes(raw.status) ? raw.status : 'Pending';
  const fallbackTime = new Date().toISOString();
  const createdAt = typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : fallbackTime;
  const updatedAt = typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt;

  return {
    id,
    title,
    description,
    priority,
    dueDate,
    status,
    createdAt,
    updatedAt,
  };
}

/**
 * Load tasks from browser localStorage safely.
 *
 * @returns {{ ok: boolean, data: Array<object>, error: string | null }}
 */
export function loadTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { ok: true, data: [], error: null };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ok: false, data: [], error: LOAD_ERROR_MESSAGE };
    }

    const sanitized = parsed.map(sanitizeStoredTask).filter(Boolean);
    return { ok: true, data: sanitized, error: null };
  } catch {
    return { ok: false, data: [], error: LOAD_ERROR_MESSAGE };
  }
}

/**
 * Persist tasks array to browser localStorage safely.
 *
 * @param {Array<object>} tasks
 * @returns {{ ok: boolean, error: string | null }}
 */
export function saveTasks(tasks) {
  if (!Array.isArray(tasks)) {
    return { ok: false, error: SAVE_ERROR_MESSAGE };
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: SAVE_ERROR_MESSAGE };
  }
}

/**
 * Clear stored tasks from browser localStorage.
 *
 * @returns {{ ok: boolean, error: string | null }}
 */
export function clearTasks() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: CLEAR_ERROR_MESSAGE };
  }
}
