/**
 * Reusable themed loading skeleton placeholders for dashboard stats and task cards.
 */
export function LoadingSkeleton({ variant = 'tasks', count }) {
  if (variant === 'stats') {
    const itemCount = count ?? 4;
    return (
      <section
        role="status"
        aria-busy="true"
        aria-label="Loading dashboard summary"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <span className="sr-only">Loading dashboard statistics...</span>
        {Array.from({ length: itemCount }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5"
          >
            <div className="h-3 w-20 rounded bg-bg-subtle" />
            <div className="mt-3 h-8 w-14 rounded bg-bg-subtle" />
          </div>
        ))}
      </section>
    );
  }

  const itemCount = count ?? 4;
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <span className="sr-only">Loading tasks...</span>
      {Array.from({ length: itemCount }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-card"
        >
          <div className="flex gap-2">
            <div className="h-5 w-16 rounded-full bg-bg-subtle" />
            <div className="h-5 w-20 rounded-full bg-bg-subtle" />
          </div>
          <div className="mt-4 h-5 w-3/4 rounded bg-bg-subtle" />
          <div className="mt-2 h-4 w-full rounded bg-bg-subtle" />
          <div className="mt-5 flex gap-2 border-t border-border pt-3">
            <div className="h-7 w-20 rounded-lg bg-bg-subtle" />
            <div className="h-7 w-14 rounded-lg bg-bg-subtle" />
          </div>
        </div>
      ))}
    </section>
  );
}

export default LoadingSkeleton;
