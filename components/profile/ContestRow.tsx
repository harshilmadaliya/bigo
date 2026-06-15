import { fmtDate } from "./helpers";

export default function ContestRow({
  name,
  date,
  rank,
  delta,
  rating,
}: {
  name: string;
  date: string;
  rank: number;
  delta: number;
  rating: number;
}) {
  const up = delta >= 0;
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg mb-2 border border-zinc-200/40 dark:border-zinc-700/30 transition-all duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80">
      <div className="min-w-0">
        <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium truncate max-w-[220px] sm:max-w-none">
          {name}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{date}</div>
      </div>
      <div className="flex items-center gap-3 sm:gap-4 text-right shrink-0">
        <div>
          <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            #{rank.toLocaleString()}
          </div>
          <div className="text-[11px] text-zinc-400">rank</div>
        </div>
        <div
          className={`text-sm font-bold min-w-[40px] ${up ? "text-emerald-500" : "text-red-500"}`}
        >
          {up ? "+" : ""}
          {delta}
        </div>
        <div className="text-xs text-zinc-400 min-w-[32px]">{rating}</div>
      </div>
    </div>
  );
}
