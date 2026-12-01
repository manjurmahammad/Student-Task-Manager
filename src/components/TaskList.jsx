import { getTodayLocalISO, isTaskOverdue } from '../utils/dateUtils.js';
import TaskCard from './TaskCard.jsx';

/**
 * Renders the list of TaskCards with overdue indicators, empty-list state, and empty-filter state.
 */
export function TaskList({
  tasks,
  totalTaskCount = tasks.length,
  hasActiveFilters = false,
  onToggleStatus,
  onEdit,
  onDelete,
  onClearFilters,
}) {
  if (totalTaskCount === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">No tasks yet</h2>
        <p className="mt-1 text-sm text-slate-600">
          Create your first task above to get started.
        </p>
      </section>
    );
  }

  if (tasks.length === 0 && hasActiveFilters) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">No tasks match your filters</h2>
        <p className="mt-1 text-sm text-slate-600">
          Try adjusting your status, priority, or search query.
        </p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}

export default TaskList;
