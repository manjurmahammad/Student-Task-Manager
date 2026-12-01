import { VALID_PRIORITIES } from '../utils/taskValidation.js';

const STATUS_OPTIONS = ['All', 'Pending', 'Completed'];

const FILTER_CONTROL_CLASS =
  'mt-1.5 block w-full rounded-xl border border-border-strong bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-focus-ring/25';

/**
 * Modern SaaS filter and search toolbar (status pills, priority select, title search, clear button).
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
      className="rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors sm:p-5"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wide text-text-muted">
            Status
          </span>
          <div
            role="group"
            aria-label="Filter by status"
            className="mt-1.5 inline-flex flex-wrap gap-1 rounded-xl border border-border bg-bg-subtle p-1"
          >
            {STATUS_OPTIONS.map((statusOption) => {
              const isSelected = filters.status === statusOption;
              return (
                <button
                  key={statusOption}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onStatusChange(statusOption)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                    isSelected
                      ? 'bg-surface text-accent-text shadow-xs ring-1 ring-border'
                      : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                  }`}
                >
                  {statusOption}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="filter-priority"
              className="block text-xs font-semibold uppercase tracking-wide text-text-muted"
            >
              Filter by Priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(event) => onPriorityChange(event.target.value)}
              className={FILTER_CONTROL_CLASS}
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
              className="block text-xs font-semibold uppercase tracking-wide text-text-muted"
            >
              Search Tasks
            </label>
            <input
              id="filter-search"
              type="search"
              value={filters.searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by title..."
              className={FILTER_CONTROL_CLASS}
            />
          </div>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
            className="w-full rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-text-primary transition hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50 xl:w-auto"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </section>
  );
}

export default TaskFilters;
