import ThemeSelector from './ThemeSelector.jsx';

/**
 * Modern SaaS application header with branding, task summary pill, and 3-mode theme selector.
 */
export function Header({ totalCount = 0, themePreference = 'system', onSelectTheme }) {
  const countLabel = totalCount === 1 ? '1 Task' : `${totalCount} Tasks`;

  return (
    <header className="border-b border-border bg-surface/95 backdrop-blur-xs transition-colors">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-xs"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              Student Task Manager
            </h1>
            <p className="text-xs text-text-secondary sm:text-sm">
              Organize homework, assignments, and study deadlines in one place.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          {onSelectTheme && (
            <ThemeSelector themePreference={themePreference} onChange={onSelectTheme} />
          )}
          <span className="inline-flex items-center rounded-full border border-accent-border bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-text sm:text-sm">
            {countLabel}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
