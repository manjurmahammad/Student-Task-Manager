import LoadingSkeleton from './LoadingSkeleton.jsx';

const STAT_CARDS = [
  {
    key: 'total',
    label: 'Total',
    testId: 'stat-total',
    cardClass: 'border-border bg-surface',
    badgeClass: 'bg-accent-soft text-accent-text border-accent-border',
    valueClass: 'text-text-primary',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
      </svg>
    ),
  },
  {
    key: 'pending',
    label: 'Pending',
    testId: 'stat-pending',
    cardClass: 'border-info-border bg-info-bg',
    badgeClass: 'bg-surface/80 text-info-text border-info-border',
    valueClass: 'text-info-text',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
  {
    key: 'completed',
    label: 'Completed',
    testId: 'stat-completed',
    cardClass: 'border-success-border bg-success-bg',
    badgeClass: 'bg-surface/80 text-success-text border-success-border',
    valueClass: 'text-success-text',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <path d="m9 11 3 3L22 4" />
      </svg>
    ),
  },
  {
    key: 'overdue',
    label: 'Overdue',
    testId: 'stat-overdue',
    cardClass: 'border-danger-border bg-danger-bg',
    badgeClass: 'bg-surface/80 text-danger-text border-danger-border',
    valueClass: 'text-danger-text',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    ),
  },
];

/**
 * Displays 4 responsive SaaS summary stat cards or loading skeletons.
 */
export function DashboardStats({ stats = {}, isLoading = false }) {
  if (isLoading) {
    return <LoadingSkeleton variant="stats" />;
  }

  return (
    <section aria-label="Dashboard summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {STAT_CARDS.map((card) => (
        <div
          key={card.key}
          data-testid={card.testId}
          className={`rounded-2xl border p-4 shadow-card transition-colors sm:p-5 ${card.cardClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              {card.label}
            </p>
            <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${card.badgeClass}`}>
              {card.icon}
            </span>
          </div>
          <p className={`mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl ${card.valueClass}`}>
            {stats[card.key] ?? 0}
          </p>
        </div>
      ))}
    </section>
  );
}

export default DashboardStats;
