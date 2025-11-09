import type { TimeEntry } from '../lib/server-api';
import { formatRange } from '../utils/date';

interface TimelineProps {
  entries: TimeEntry[];
}

const sourceLabels: Record<string, string> = {
  manual: 'Manual',
  calendar: 'Calendar',
  auto: 'Auto-context',
};

export function Timeline({ entries }: TimelineProps) {
  return (
    <div className="card flex flex-col gap-4">
      <h3 className="section-heading">Today&apos;s timeline</h3>
      <div className="flex flex-col gap-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-start gap-3 rounded-card border border-neutral-200 bg-surface px-4 py-3 shadow-sm"
          >
            <div
              className="mt-1 h-10 w-1 rounded-full"
              style={{ backgroundColor: entry.project?.color ?? '#3B68FF' }}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-neutral-900">{entry.label}</p>
                <span className="text-sm text-neutral-500">
                  {entry.end ? formatRange(entry.start, entry.end) : 'Running'}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                <span className="rounded-pill bg-primarySoft px-2 py-1 font-medium text-primary">
                  {entry.project?.name ?? 'Uncategorized'}
                </span>
                <span>{sourceLabels[entry.source ?? 'manual'] ?? entry.source ?? 'Manual'}</span>
                {entry.notes ? <span>• {entry.notes}</span> : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


