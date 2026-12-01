import { VALID_PRIORITIES } from '../utils/taskValidation.js';

const STATUS_OPTIONS = ['All', 'Pending', 'Completed'];

/**
 * Filter and search toolbar for tasks (status tabs, priority select, title search, clear button).
 */
export function TaskFilters({
  filters,
  onStatusChange,
  onPriorityChange,
  onSearchChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <section
      aria-label="Task filters"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Status
          </span>
          <div
            role="group"
            aria-label="Filter by status"
            className="mt-1.5 inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1"
          >
            {STATUS_OPTIONS.map((statusOption) => {
              const isSelected = filters.status === statusOption;
              return (
                <button
                  key={statusOption}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onStatusChange(statusOption)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    isSelected
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {statusOption}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
          <div>
            <label
              htmlFor="filter-priority"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Filter by Priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(event) => onPriorityChange(event.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Priorities</option>
              {VALID_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-search"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Search Tasks
            </label>
            <input
              id="filter-search"
              type="search"
              value={filters.searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by title..."
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </section>
  );
}

export default TaskFilters;
