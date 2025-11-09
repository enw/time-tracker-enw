interface FocusBreakdownChartProps {
  data: Array<{ label: string; hours: number }>;
}

const COLORS = ['#3B68FF', '#12B76A', '#F79009', '#D92D20'];

export function FocusBreakdownChart({ data }: FocusBreakdownChartProps) {
  const max = data.length > 0 ? Math.max(...data.map((item) => item.hours)) : 0;

  return (
    <div className="card flex flex-col gap-4">
      <h3 className="section-heading">Focus this week</h3>
      <div className="flex flex-col gap-3">
        {data.length === 0 ? (
          <p className="text-sm text-neutral-500">No tracked hours yet.</p>
        ) : (
          data.map((item, index) => {
            const width = max > 0 ? `${Math.round((item.hours / max) * 100)}%` : '0%';
          const color = COLORS[index % COLORS.length];
          return (
            <div key={item.label}>
              <div className="flex justify-between text-sm font-medium text-neutral-500">
                <span>{item.label}</span>
                <span>{item.hours.toFixed(1)}h</span>
              </div>
              <div className="h-2 rounded-full bg-primarySoft">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width, backgroundColor: color }}
                />
              </div>
            </div>
          );
          })
        )}
      </div>
    </div>
  );
}


