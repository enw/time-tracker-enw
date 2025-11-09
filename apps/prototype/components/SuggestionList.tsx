import type { AutoSuggestion } from '../lib/data-loader';

interface SuggestionListProps {
  suggestions: AutoSuggestion[];
}

export function SuggestionList({ suggestions }: SuggestionListProps) {
  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="section-heading">Automatic tracking</h3>
        <span className="rounded-pill bg-primarySoft px-3 py-1 text-sm font-medium text-primary">
          {suggestions.filter((s) => s.status === 'pending').length} pending
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className="rounded-card border border-neutral-200 bg-surface px-4 py-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-neutral-900">{suggestion.label}</p>
                <p className="text-xs text-neutral-500">
                  {suggestion.durationMinutes} min · {suggestion.app ?? 'Calendar'} ·{' '}
                  {suggestion.projectSuggestion ?? 'No project'}
                </p>
              </div>
              <span className="rounded-pill bg-surfaceMuted px-2 py-1 text-xs font-medium text-neutral-500">
                {(suggestion.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                className="rounded-pill bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition"
                disabled={suggestion.status !== 'pending'}
              >
                {suggestion.status === 'pending' ? 'Accept' : 'Added'}
              </button>
              <button
                className="rounded-pill border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-500 transition"
                disabled={suggestion.status !== 'pending'}
              >
                {suggestion.status === 'pending' ? 'Dismiss' : 'View entry'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


