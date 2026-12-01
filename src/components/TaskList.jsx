import { getDueCountdownInfo, getTodayLocalISO, isTaskOverdue } from '../utils/dateUtils.js';
import LoadingSkeleton from './LoadingSkeleton.jsx';
import TaskCard from './TaskCard.jsx';

/**
 * Renders the list of TaskCards, loading skeletons, empty-list state, and empty-filter state.
 */
export function TaskList({
  tasks,
  totalTaskCount = tasks.length,
  hasActiveFilters = false,
  isLoading = false,
  onToggleStatus,
  onEdit,
  onDelete,
  onClearFilters,
}) {
  if (isLoading) {
    return <LoadingSkeleton variant="tasks" />;
  }

  if (totalTaskCount === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center shadow-card transition-colors sm:p-10">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent-text"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-text-primary">No tasks yet</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Create your first task using the form to get started.
        </p>
      </section>
    );
  }

  if (tasks.length === 0 && hasActiveFilters) {
    return (
      <section className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center shadow-card transition-colors sm:p-10">
        <h2 className="text-base font-semibold text-text-primary">No tasks match your filters</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Try adjusting your status, priority, or search query.
        </p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            Reset Filters
          </button>
        )}
      </section>
    );
  }

  const todayISO = getTodayLocalISO();

  return (
    <section aria-label="Task list" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          isOverdue={isTaskOverdue(task, todayISO)}
          dueCountdown={getDueCountdownInfo(task, todayISO)}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}

export default TaskList;
