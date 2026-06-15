export default function BarRow({
  label,
  count,
  max,
  color,
  labelClass = "",
}: {
  label: string;
  count: number;
  max: number;
  color: string;
  labelClass?: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className={`text-xs w-24 shrink-0 truncate ${labelClass}`}>
        {label}
      </span>
      <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.round((count / max) * 100)}%`,
            background: color,
          }}
        />
      </div>
      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 min-w-[22px] text-right">
        {count}
      </span>
    </div>
  );
}
