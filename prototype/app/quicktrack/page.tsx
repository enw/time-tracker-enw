import { ShortcutKey } from '../../components/ShortcutKey';
import { Timeline } from '../../components/Timeline';
import { loadTimeEntries } from '../../lib/data-loader';

export default async function QuicktrackPage() {
  const entries = await loadTimeEntries();
  const recent = entries.slice(0, 3);

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold text-neutral-900">Quicktrack</h1>
          <p className="text-neutral-500">
            Capture a moment without breaking flow. Hit your shortcut, type what you&apos;re doing,
            and go back to work.
          </p>
        </div>
        <div className="flex flex-col gap-4 rounded-card border border-neutral-200 bg-surfaceMuted p-4">
          <span className="text-sm font-semibold text-neutral-700">Shortcut</span>
          <ShortcutKey keys={['⌥ Option', 'Shift', 'Space']} />
          <p className="text-sm text-neutral-500">
            Customize from the desktop app. Quicktrack is synced across devices.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-neutral-200 bg-surface p-4">
            <span className="text-sm font-semibold text-neutral-700">What&apos;s tracking</span>
            <div className="mt-3 flex flex-col gap-3">
              <label className="flex flex-col gap-2 text-sm text-neutral-700">
                Activity
                <input
                  className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
                  value="Design sprint – Client Alpha"
                  readOnly
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-neutral-700">
                Project
                <select className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none">
                  <option>Client Alpha</option>
                  <option>Product</option>
                  <option>Admin</option>
                </select>
              </label>
            </div>
            <div className="mt-4 flex gap-3">
              <button className="rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm">
                Start timer
              </button>
              <button className="rounded-pill border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700">
                Log manual
              </button>
            </div>
          </div>
          <div className="rounded-card border border-neutral-200 bg-surface p-4">
            <span className="text-sm font-semibold text-neutral-700">Recent Quicktrack entries</span>
            <ul className="mt-3 flex flex-col gap-3 text-sm text-neutral-600">
              {recent.map((entry) => (
                <li key={entry.id} className="rounded-card bg-surfaceMuted px-3 py-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-neutral-900">{entry.label}</span>
                    <span>{entry.project ?? 'Uncategorized'}</span>
                  </div>
                  <span className="text-xs text-neutral-500">
                    Logged from {entry.source === 'manual' ? 'Quicktrack' : entry.source}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Timeline entries={entries} />
    </div>
  );
}


