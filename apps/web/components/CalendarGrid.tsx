import type { CalendarEvent, TimeEntry } from '../lib/data-loader';
import { formatRange } from '../utils/date';

interface CalendarGridProps {
  events: CalendarEvent[];
  entries: TimeEntry[];
}

interface CalendarItem {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'event' | 'entry';
  associated?: string;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarGrid({ events, entries }: CalendarGridProps) {
  const items: CalendarItem[] = [
    ...events.map((event) => ({
      id: event.id,
      title: event.title,
      start: new Date(event.start),
      end: new Date(event.end),
      type: 'event' as const,
      associated: event.matchedTimeEntryId,
    })),
    ...entries.map((entry) => ({
      id: entry.id,
      title: entry.label,
      start: new Date(entry.start),
      end: entry.end ? new Date(entry.end) : new Date(entry.start),
      type: 'entry' as const,
      associated: entry.project ?? undefined,
    })),
  ].sort((a, b) => a.start.getTime() - b.start.getTime());

  return (
    <div className="card flex flex-col gap-4">
      <h3 className="section-heading">Calendar overlay</h3>
      <div className="grid grid-cols-7 gap-3">
        {DAYS.map((day) => (
          <div key={day} className="rounded-card border border-neutral-200 bg-surface p-3">
            <div className="text-sm font-semibold text-neutral-700">{day}</div>
            <div className="mt-2 flex flex-col gap-2">
              {items
                .filter((item) => formatDay(item.start) === day)
                .map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="rounded-card border border-neutral-200 bg-surfaceMuted p-2"
                  >
                    <p className="text-sm font-semibold text-neutral-900">{item.title}</p>
                    <p className="text-xs text-neutral-500">
                      {formatRange(item.start.toISOString(), item.end.toISOString())}
                    </p>
                    {item.associated ? (
                      <p className="mt-1 text-xs text-primary">
                        {item.type === 'event' ? 'Matched to entry' : item.associated}
                      </p>
                    ) : null}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDay(date: Date): string {
  return DAYS[date.getUTCDay() === 0 ? 6 : date.getUTCDay() - 1];
}


