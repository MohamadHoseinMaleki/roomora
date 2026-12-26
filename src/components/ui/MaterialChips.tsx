// Canonical pill-chip selector (Task 018 S4). No moh-kit counterpart;
// API and DS v2 styling preserved from ui.tsx (S3).
export function MaterialChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
            value === opt.id
              ? 'bg-accent text-white shadow-warm-sm'
              : 'bg-surface-subtle text-inkWarm-secondary hover:bg-surface-muted'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
