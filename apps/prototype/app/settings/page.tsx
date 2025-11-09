import { loadCalendarEvents } from '../../lib/data-loader';

export default async function SettingsPage() {
  const events = await loadCalendarEvents();
  const lastSync = events[0]?.start ?? new Date().toISOString();

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Settings</h1>
        <p className="text-neutral-500">
          Manage the desktop helper, automatic tracking, and integrations. These controls mirror the
          Worker API routes planned for production.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card flex flex-col gap-3">
          <h2 className="section-heading">Automatic tracking</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Desktop helper</span>
            <span className="rounded-pill bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">
              Connected
            </span>
          </div>
          <p className="text-sm text-neutral-500">
            Collect app context locally and sync suggestions when you approve them.
          </p>
          <button className="self-start rounded-pill border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700">
            Pause tracking
          </button>
        </div>

        <div className="card flex flex-col gap-3">
          <h2 className="section-heading">Calendar integrations</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Google Calendar</span>
            <span className="rounded-pill bg-primarySoft px-3 py-1 text-sm font-semibold text-primary">
              Active
            </span>
          </div>
          <p className="text-sm text-neutral-500">
            Last synced {new Date(lastSync).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.
          </p>
          <div className="flex gap-2">
            <button className="rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm">
              Re-sync now
            </button>
            <button className="rounded-pill border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700">
              Disconnect
            </button>
          </div>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="section-heading">Notifications</h2>
        <p className="text-sm text-neutral-500">
          Daily reminder at 6pm, Monday recap email, Suggestions digest. Hooked into Workers Queues
          for future automation.
        </p>
        <div className="flex flex-col gap-2 text-sm text-neutral-600">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked readOnly className="h-4 w-4 accent-primary" />
            Daily nudges to review auto-context
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked readOnly className="h-4 w-4 accent-primary" />
            Monday summary with streak progress
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-primary" readOnly />
            Budget alerts (coming soon)
          </label>
        </div>
      </section>
    </div>
  );
}


