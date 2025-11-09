interface ShortcutKeyProps {
  keys: string[];
}

export function ShortcutKey({ keys }: ShortcutKeyProps) {
  return (
    <div className="flex gap-2 text-sm text-neutral-700">
      {keys.map((key) => (
        <span
          key={key}
          className="rounded-pill border border-neutral-200 bg-surface px-3 py-1 font-medium shadow-sm"
        >
          {key}
        </span>
      ))}
    </div>
  );
}


