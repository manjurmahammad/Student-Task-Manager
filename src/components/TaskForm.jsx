import { useEffect, useRef, useState } from 'react';
import { VALID_PRIORITIES, validateTaskInput } from '../utils/taskValidation.js';

const INITIAL_VALUES = {
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: '',
};

/**
 * Reusable create/edit task form with inline validation and rapid-submit protection.
 */
export function TaskForm({ editingTask = null, onSubmit, onCancelEdit }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const submitLockRef = useRef(false);
  const unlockTimerRef = useRef(null);

  const releaseSubmitLock = () => {
    submitLockRef.current = false;
    if (unlockTimerRef.current) {
      clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  };

  useEffect(() => {
    releaseSubmitLock();
    setErrors({});
    if (editingTask) {
      setValues({
        title: editingTask.title || '',
        description: editingTask.description || '',
        priority: editingTask.priority || 'Medium',
        dueDate: editingTask.dueDate || '',
      });
    } else {
      setValues(INITIAL_VALUES);
    }
  }, [editingTask]);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const handleFieldChange = (field) => (event) => {
    releaseSubmitLock();
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Prevent duplicate submissions from rapid double-clicks or repeated submits.
    if (submitLockRef.current) {
      return;
    }

    const validation = validateTaskInput(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    submitLockRef.current = true;
    const result = onSubmit(validation.normalized);

    if (result && result.ok) {
      if (!editingTask) {
        setValues(INITIAL_VALUES);
      }
      setErrors({});
      unlockTimerRef.current = setTimeout(() => {
        submitLockRef.current = false;
        unlockTimerRef.current = null;
      }, 300);
      return;
    }

    releaseSubmitLock();
    if (result && result.errors) {
      setErrors(result.errors);
    }
  };

  const isEditing = Boolean(editingTask);

  return (
    <section
      aria-labelledby="task-form-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <h2 id="task-form-heading" className="text-lg font-semibold text-slate-900">
        {isEditing ? 'Edit Task' : 'Add New Task'}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={values.title}
            onChange={handleFieldChange('title')}
            placeholder="e.g., Read Chapter 4 for Biology"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.title && (
            <p id="task-title-error" className="mt-1 text-xs font-medium text-red-600">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            value={values.description}
            onChange={handleFieldChange('description')}
            placeholder="Optional notes, textbook pages, or assignment details"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'task-description-error' : undefined}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.description && (
            <p id="task-description-error" className="mt-1 text-xs font-medium text-red-600">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={values.priority}
              onChange={handleFieldChange('priority')}
              aria-invalid={Boolean(errors.priority)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {VALID_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.priority}</p>
            )}
          </div>

          <div>
            <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
              Due Date
            </label>
            <input
              id="task-due-date"
              name="dueDate"
              type="date"
              value={values.dueDate}
              onChange={handleFieldChange('dueDate')}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.dueDate && (
              <p id="task-due-date-error" className="mt-1 text-xs font-medium text-red-600">
                {errors.dueDate}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
          {isEditing && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 sm:w-auto"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:w-auto"
          >
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default TaskForm;
