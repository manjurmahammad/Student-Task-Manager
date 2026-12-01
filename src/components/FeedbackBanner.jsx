/**
 * Accessible dismissible notification banner for success and error feedback.
 */
export function FeedbackBanner({ feedback, onDismiss }) {
  if (!feedback || !feedback.message) {
    return null;
  }

  const isError = feedback.type === 'error';
  const containerClasses = isError
    ? 'border-red-200 bg-red-50 text-red-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  const buttonClasses = isError
    ? 'text-red-700 hover:bg-red-100 focus-visible:ring-red-600'
    : 'text-emerald-700 hover:bg-emerald-100 focus-visible:ring-emerald-600';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${containerClasses}`}
    >
      <p className="min-w-0 flex-1 break-words font-medium">{feedback.message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 ${buttonClasses}`}
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export default FeedbackBanner;
