import { SuggestionList } from '../../components/SuggestionList';
import { CalendarGrid } from '../../components/CalendarGrid';
import { loadAutoSuggestions, loadCalendarEvents, loadTimeEntries } from '../../lib/data-loader';

export default async function AutomaticTrackingPage() {
  const suggestions = await loadAutoSuggestions();
  const events = await loadCalendarEvents();
  const entries = await loadTimeEntries();

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Automatic tracking</h1>
        <p className="text-neutral-500">
          Desktop context and calendar events fill gaps in your timesheet. Review suggestions in one
          place and keep or dismiss with a click.
        </p>
        <div className="rounded-card border border-neutral-200 bg-surfaceMuted p-4 text-sm text-neutral-600">
          <p className="font-semibold text-neutral-900">Privacy first</p>
          <p className="mt-1">
            App context never leaves your device until you approve it. Choose which apps contribute
            suggestions and pause at any time.
          </p>
        </div>
      </section>

      <SuggestionList suggestions={suggestions} />

      <CalendarGrid events={events} entries={entries} />
    </div>
  );
}


