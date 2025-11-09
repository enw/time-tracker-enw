import { HeroMetric } from '../components/HeroMetric';
import { TimerCard } from '../components/TimerCard';
import { FocusBreakdownChart } from '../components/FocusBreakdownChart';
import { Timeline } from '../components/Timeline';
import { CalendarGrid } from '../components/CalendarGrid';
import {
  loadDashboard,
  loadTimeEntries,
  loadCalendarEvents,
} from '../lib/data-loader';

export default async function DashboardPage() {
  const dashboard = await loadDashboard();
  const entries = await loadTimeEntries();
  const events = await loadCalendarEvents();

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-6 md:grid-cols-4">
        <HeroMetric
          label="Tracked this week"
          value={`${dashboard.trackedHours.toFixed(1)}h`}
          badge={`Goal ${dashboard.goalHours}h`}
        />
        <HeroMetric
          label="Auto-context captured"
          value={`${dashboard.autoContextCaptured.toFixed(1)}h`}
          badge="+18% vs last week"
          accent="accent"
        />
        <HeroMetric label="Streak" value={`${dashboard.streakDays} days`} accent="neutral" />
        <HeroMetric label="Focus goal" value={dashboard.dateRange} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          {dashboard.activeTimer ? (
            <TimerCard
              label={dashboard.activeTimer.project}
              startedAt={dashboard.activeTimer.start}
            />
          ) : null}
          <Timeline entries={entries} />
        </div>
        <FocusBreakdownChart data={dashboard.focusBreakdown} />
      </section>

      <CalendarGrid events={events} entries={entries} />
    </div>
  );
}


