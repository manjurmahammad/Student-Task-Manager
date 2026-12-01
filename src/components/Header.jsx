/**
 * Top application header with title, student-friendly tagline, and total task count badge.
 */
export function Header({ totalCount = 0 }) {
  const countLabel = totalCount === 1 ? '1 Task' : `${totalCount} Tasks`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Student Task Manager
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize homework, assignments, and study deadlines in one place.
          </p>
        </div>
        <div className="shrink-0">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
            {countLabel}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
