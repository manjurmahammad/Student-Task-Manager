import { useRef, useState } from 'react';

const PRIORITY_STYLES = {
  Low: 'border-border bg-bg-subtle text-text-secondary',
  Medium: 'border-warning-border bg-warning-bg text-warning-text',
  High: 'border-danger-border bg-danger-bg text-danger-text',
};

const COUNTDOWN_STYLES = {
  info: 'border-info-border bg-info-bg text-info-text',
  warning: 'border-warning-border bg-warning-bg text-warning-text',
  danger: 'border-danger-border bg-danger-bg text-danger-text',
};

/**
 * Displays a single redesigned task card with remaining-days countdown, overdue warning, and task actions.
 */
export function TaskCard({
  task,
  isOverdue = false,
  dueCountdown = null,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const isDeletingRef = useRef(false);
  const isCompleted = task.status === 'Completed';
  const priorityClass = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;

  const handleStartDelete = () => {
    if (isConfirmingDelete || isDeletingRef.current) {
      return;
    }
    setIsConfirmingDelete(true);
  };

  const handleCancelDelete = () => {
    if (isDeletingRef.current) {
      return;
    }
    setIsConfirmingDelete(false);
  };

  const handleConfirmDelete = () => {
    if (isDeletingRef.current) {
      return;
    }
    isDeletingRef.current = true;
    const result = onDelete?.(task.id);
    if (result && !result.ok) {
      isDeletingRef.current = false;
      setIsConfirmingDelete(false);
    }
  };

  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-surface p-5 shadow-card transition hover:border-border-strong ${
        isOverdue ? 'border-danger-border' : 'border-border'
      }`}
    >
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityClass}`}
          >
            {task.priority}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              isCompleted
                ? 'border-success-border bg-success-bg text-success-text'
                : 'border-info-border bg-info-bg text-info-text'
            }`}
          >
            {task.status}
          </span>
          {isOverdue && (
            <span className="inline-flex items-center rounded-full border border-danger-border bg-danger-bg px-2.5 py-0.5 text-xs font-semibold text-danger-text">
              Overdue
            </span>
          )}
        </div>

        <h3
          className={`break-words [overflow-wrap:anywhere] text-base font-semibold leading-snug ${
            isCompleted ? 'text-text-muted line-through' : 'text-text-primary'
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="break-words [overflow-wrap:anywhere] text-sm leading-relaxed text-text-secondary">
            {task.description}
          </p>
        )}

        {task.dueDate && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-3.5 w-3.5"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>Due: {task.dueDate}</span>
            </p>
            {dueCountdown && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  COUNTDOWN_STYLES[dueCountdown.tone] || COUNTDOWN_STYLES.info
                }`}
              >
                {dueCountdown.label}
              </span>
            )}
          </div>
        )}

        {dueCountdown?.warningMessage && (
          <div
            role="note"
            className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs font-medium text-danger-text"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mt-0.5 h-4 w-4 shrink-0"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
            <span>{dueCountdown.warningMessage}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
        <button
          type="button"
          onClick={() => onToggleStatus?.(task.id)}
          className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          {isCompleted ? 'Reopen' : 'Complete'}
        </button>

        <button
          type="button"
          onClick={() => onEdit?.(task)}
          className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Edit
        </button>

        {!isConfirmingDelete ? (
          <button
            type="button"
            onClick={handleStartDelete}
            className="ml-auto rounded-lg border border-danger-border bg-danger-bg px-3 py-1.5 text-xs font-semibold text-danger-text transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            Delete
          </button>
        ) : (
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="rounded-lg bg-danger-solid px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-danger-solid-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={handleCancelDelete}
              className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default TaskCard;
