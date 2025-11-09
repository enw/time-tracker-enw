import { ShortcutKey } from '../../../components/ShortcutKey';
import { Timeline } from '../../../components/Timeline';
import { getProjects, getRecentTimeEntries, requireSession } from '../../../lib/server-api';
import QuicktrackControls from '../../../components/QuicktrackControls';

export default async function QuicktrackPage() {
  const { token } = await requireSession();
  const [entries, projects] = await Promise.all([
    getRecentTimeEntries(token, 8),
    getProjects(token),
  ]);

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
        <QuicktrackControls projects={projects} />
      </section>

      <Timeline entries={entries} />
    </div>
  );
}


