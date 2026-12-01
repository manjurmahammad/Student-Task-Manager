import { useEffect, useRef, useState } from 'react';
import { VALID_PRIORITIES, validateTaskInput } from '../utils/taskValidation.js';

const INITIAL_VALUES = {
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: '',
};

const INPUT_BASE_CLASS =
  'mt-1.5 block w-full rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-focus-ring/25';

/**
 * Reusable create/edit task form with SaaS surface styling, inline validation, and rapid-submit protection.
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
      className="rounded-2xl border border-border bg-surface p-5 shadow-elevated transition-colors sm:p-6"
    >
      <div className="border-b border-border pb-3">
        <h2 id="task-form-heading" className="text-lg font-semibold tracking-tight text-text-primary">
          {isEditing ? 'Edit Task' : 'Add New Task'}
        </h2>
        <p className="mt-0.5 text-xs text-text-secondary">
          {isEditing
            ? 'Update task details or cancel to keep existing values.'
            : 'Capture homework, exams, or study milestones.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-text-secondary">
            Title <span className="text-danger-text">*</span>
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
            className={INPUT_BASE_CLASS}
          />
          {errors.title && (
            <p id="task-title-error" className="mt-1.5 text-xs font-medium text-danger-text">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-description" className="block text-sm font-medium text-text-secondary">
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
            className={INPUT_BASE_CLASS}
          />
          {errors.description && (
            <p id="task-description-error" className="mt-1.5 text-xs font-medium text-danger-text">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <label htmlFor="task-priority" className="block text-sm font-medium text-text-secondary">
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={values.priority}
              onChange={handleFieldChange('priority')}
              aria-invalid={Boolean(errors.priority)}
              className={INPUT_BASE_CLASS}
            >
              {VALID_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p className="mt-1.5 text-xs font-medium text-danger-text">{errors.priority}</p>
            )}
          </div>

          <div>
            <label htmlFor="task-due-date" className="block text-sm font-medium text-text-secondary">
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
              className={INPUT_BASE_CLASS}
            />
            {errors.dueDate && (
              <p id="task-due-date-error" className="mt-1.5 text-xs font-medium text-danger-text">
                {errors.dueDate}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-end">
          {isEditing && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex w-full items-center justify-center rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:w-auto"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto"
          >
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default TaskForm;
