import { isValidCalendarDate } from './dateUtils.js';

export const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 1000;

/**
 * Validate and normalize user-submitted task fields.
 * Shared between TaskForm (inline UX) and useTasks (authoritative boundary).
 *
 * @param {{ title?: string, description?: string, priority?: string, dueDate?: string }} [input={}]
 * @returns {{
 *   isValid: boolean,
 *   errors: { title?: string, description?: string, priority?: string, dueDate?: string },
 *   normalized: { title: string, description: string, priority: 'Low' | 'Medium' | 'High', dueDate: string }
 * }}
 */
export function validateTaskInput(input = {}) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const title = typeof safeInput.title === 'string' ? safeInput.title.trim() : '';
  const description = typeof safeInput.description === 'string' ? safeInput.description.trim() : '';
  const rawPriority = typeof safeInput.priority === 'string' ? safeInput.priority.trim() : '';
  const priority = rawPriority === '' ? 'Medium' : rawPriority;
  const dueDate = typeof safeInput.dueDate === 'string' ? safeInput.dueDate.trim() : '';

  const errors = {};

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    errors.priority = 'Priority must be Low, Medium, or High.';
  }

  if (dueDate !== '' && !isValidCalendarDate(dueDate)) {
    errors.dueDate = 'Please enter a valid calendar date (YYYY-MM-DD).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      title,
      description,
      priority: VALID_PRIORITIES.includes(priority) ? priority : 'Medium',
      dueDate,
    },
  };
}
