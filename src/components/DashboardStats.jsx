const STAT_CARDS = [
  {
    key: 'total',
    label: 'Total',
    testId: 'stat-total',
    cardClass: 'border-slate-200 bg-white',
    valueClass: 'text-slate-900',
  },
  {
    key: 'pending',
    label: 'Pending',
    testId: 'stat-pending',
    cardClass: 'border-sky-200 bg-sky-50/60',
    valueClass: 'text-sky-700',
  },
  {
    key: 'completed',
    label: 'Completed',
    testId: 'stat-completed',
    cardClass: 'border-emerald-200 bg-emerald-50/60',
    valueClass: 'text-emerald-700',
  },
  {
    key: 'overdue',
    label: 'Overdue',
    testId: 'stat-overdue',
    cardClass: 'border-red-200 bg-red-50/60',
    valueClass: 'text-red-700',
  },
];

/**
 * Displays 4 responsive summary stat cards: Total, Pending, Completed, and Overdue.
 */
export function DashboardStats({ stats }) {
  return (
    <section aria-label="Dashboard summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {STAT_CARDS.map((card) => (
        <div
          key={card.key}
          data-testid={card.testId}
          className={`rounded-2xl border p-4 shadow-xs sm:p-5 ${card.cardClass}`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-bold sm:text-3xl ${card.valueClass}`}>
            {stats[card.key] ?? 0}
          </p>
        </div>
      ))}
    </section>
  );
}

export default DashboardStats;

