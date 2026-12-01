import { useRef, useState } from 'react';

const PRIORITY_STYLES = {
  Low: 'border-slate-200 bg-slate-100 text-slate-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  High: 'border-rose-200 bg-rose-50 text-rose-700',
};

/**
 * Displays a single task card with badges, completion toggle, edit trigger, and guarded inline two-step delete.
 */
export function TaskCard({
  task,
  isOverdue = false,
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
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityClass}`}
          >
            {task.priority}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${isCompleted
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-sky-200 bg-sky-50 text-sky-700'
              }`}
          >
            {task.status}
          </span>
          {isOverdue && (
            <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              Overdue
            </span>
          )}
        </div>

        <h3
          className={`break-words [overflow-wrap:anywhere] text-base font-semibold ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
            }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="break-words [overflow-wrap:anywhere] text-sm text-slate-600">
            {task.description}
          </p>
        )}

        {task.dueDate && (
          <p className="text-xs font-medium text-slate-500">Due: {task.dueDate}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onToggleStatus?.(task.id)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          {isCompleted ? 'Reopen' : 'Complete'}
        </button>

        <button
          type="button"
          onClick={() => onEdit?.(task)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          Edit
        </button>

        {!isConfirmingDelete ? (
          <button
            type="button"
            onClick={handleStartDelete}
            className="ml-auto rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Delete
          </button>
        ) : (
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={handleCancelDelete}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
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
