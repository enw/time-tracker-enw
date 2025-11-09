import { CalendarGrid } from '../../components/CalendarGrid';
import { Timeline } from '../../components/Timeline';
import { loadCalendarEvents, loadTimeEntries } from '../../lib/data-loader';

export default async function CalendarPage() {
  const events = await loadCalendarEvents();
  const entries = await loadTimeEntries();

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Calendar overlay</h1>
        <p className="text-neutral-500">
          See meetings and tracked work side-by-side. Gaps get suggested automatically so you never
          miss billable time again.
        </p>
      </section>

      <CalendarGrid events={events} entries={entries} />

      <Timeline entries={entries} />
    </div>
  );
}


