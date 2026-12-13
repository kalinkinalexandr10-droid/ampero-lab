export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex w-20 flex-col items-center gap-2"
    >
      <span className="text-xs text-muted">{label}</span>
      <span className="relative h-6 w-11 rounded-full border border-muted transition-colors duration-200 group-aria-checked:border-accent group-aria-checked:bg-accent">
        <span className="absolute top-0.5 left-0.5 size-4.5 rounded-full bg-muted transition-transform duration-200 group-aria-checked:translate-x-5 group-aria-checked:bg-bg" />
      </span>
    </button>
  );
}
