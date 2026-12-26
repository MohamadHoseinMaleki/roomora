// Canonical switch row (Task 018 S4). No moh-kit counterpart; API and DS v2
// styling preserved from ui.tsx (S3). Knob travels left when on (RTL).
export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl px-1 py-1.5 text-right transition hover:bg-surface-subtle"
    >
      <span>
        <span className="block text-xs font-medium text-inkWarm">{label}</span>
        {hint && <span className="mt-0.5 block text-[10px] leading-4 text-inkWarm-secondary">{hint}</span>}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line-strong'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-0.5' : 'left-[22px]'}`}
        />
      </span>
    </button>
  );
}
