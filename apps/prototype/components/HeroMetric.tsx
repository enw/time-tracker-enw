import clsx from 'clsx';

interface HeroMetricProps {
  label: string;
  value: string;
  badge?: string;
  accent?: 'primary' | 'accent' | 'neutral';
}

export function HeroMetric({ label, value, badge, accent = 'primary' }: HeroMetricProps) {
  const accentClass =
    accent === 'accent'
      ? 'bg-accent/10 text-accent'
      : accent === 'neutral'
        ? 'bg-neutral-200 text-neutral-700'
        : 'bg-primarySoft text-primary';

  return (
    <div className="card flex flex-col gap-3">
      <span className="text-sm font-medium text-neutral-500 uppercase tracking-wide">{label}</span>
      <div className="flex items-end justify-between">
        <span className="text-[40px] leading-[48px] font-semibold text-neutral-900">{value}</span>
        {badge ? (
          <span className={clsx('px-3 py-1 rounded-pill text-sm font-medium', accentClass)}>
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}


