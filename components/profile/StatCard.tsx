export default function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-700/40 bg-white dark:bg-zinc-900/60 p-4 transition-all duration-300 hover:shadow-md hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50 hover:-translate-y-0.5">
      {accent && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500" />
      )}
      <div className="text-xs font-medium text-zinc-400 dark:text-zinc-500 mb-1 uppercase tracking-wider">
        {label}
      </div>
      <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        {value}
      </div>
      {sub && (
        <div className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
}
