/**
 * Accessible dismissible notification banner for success and error feedback.
 */
export function FeedbackBanner({ feedback, onDismiss }) {
  if (!feedback || !feedback.message) {
    return null;
  }

  const isError = feedback.type === 'error';
  const containerClasses = isError
    ? 'border-danger-border bg-danger-bg text-danger-text'
    : 'border-success-border bg-success-bg text-success-text';
  const buttonClasses = isError
    ? 'text-danger-text hover:bg-surface/60 focus-visible:ring-focus-ring'
    : 'text-success-text hover:bg-surface/60 focus-visible:ring-focus-ring';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-card transition-colors ${containerClasses}`}
    >
      <p className="min-w-0 flex-1 break-words font-medium">{feedback.message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 ${buttonClasses}`}
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export default FeedbackBanner;
