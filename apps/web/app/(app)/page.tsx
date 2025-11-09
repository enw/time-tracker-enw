import { HeroMetric } from '../../components/HeroMetric';
import { FocusBreakdownChart } from '../../components/FocusBreakdownChart';
import { Timeline } from '../../components/Timeline';
import {
  getAnalyticsSummary,
  getProjects,
  getRecentTimeEntries,
  requireSession,
} from '../../lib/server-api';

export default async function DashboardPage() {
  const { token } = await requireSession();
  const [summary, entries, projects] = await Promise.all([
    getAnalyticsSummary(token),
    getRecentTimeEntries(token, 10),
    getProjects(token),
  ]);

  const totalHours = summary.totalSeconds / 3600;
  const autoHours = summary.breakdown
    .filter((item) => item.projectId === null)
    .reduce((sum, item) => sum + item.seconds / 3600, 0);

  const focusBreakdown = summary.breakdown.map((item) => ({
    label: item.name ?? 'Uncategorized',
    hours: item.seconds / 3600,
  }));

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-6 md:grid-cols-3">
        <HeroMetric
          label="Tracked this week"
          value={`${totalHours.toFixed(1)}h`}
          badge={summary.range.toUpperCase()}
        />
        <HeroMetric
          label="Auto-context captured"
          value={`${autoHours.toFixed(1)}h`}
          badge={`${((autoHours / Math.max(totalHours, 1e-6)) * 100).toFixed(0)}% of total`}
          accent="accent"
        />
        <HeroMetric
          label="Active projects"
          value={`${projects.length}`}
          accent="neutral"
          badge="Workspace"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          <Timeline entries={entries} />
        </div>
        <FocusBreakdownChart data={focusBreakdown} />
      </section>
    </div>
  );
}


