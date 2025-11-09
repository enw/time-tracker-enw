import { formatRelative } from '../utils/date';

interface TimerCardProps {
  label: string;
  startedAt: string;
}

export function TimerCard({ label, startedAt }: TimerCardProps) {
  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-neutral-500">Active timer</span>
        <span className="rounded-pill bg-primarySoft px-2 py-1 text-xs font-semibold text-primary">
          Tracking
        </span>
      </div>
      <div>
        <p className="text-lg font-semibold text-neutral-900">{label}</p>
        <p className="text-sm text-neutral-500">Running since {formatRelative(startedAt)}</p>
      </div>
      <button className="self-start rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 transition">
        Stop timer
      </button>
    </div>
  );
}


