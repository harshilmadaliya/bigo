import DonutChart from "./DonutChart";
import StatCard from "./StatCard";

export default function PlatformStreak({
  lcTotal,
  cfTotal,
  lcStreak,
  cfStreak,
}: {
  lcTotal: number;
  cfTotal: number;
  lcStreak: { maxStreak: number; totalActiveDays: number };
  cfStreak: { maxStreak: number; totalActiveDays: number };
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
          Platform Split
        </h3>
        <div className="flex items-center justify-center gap-6 mb-4">
          <div className="flex items-center gap-1.5 text-sm text-zinc-500">
            <span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" />
            LeetCode {lcTotal}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-zinc-500">
            <span className="w-3 h-3 rounded-sm bg-violet-500 inline-block" />
            Codeforces {cfTotal}
          </div>
        </div>
        <div className="w-44 h-44 mx-auto">
          <DonutChart lc={lcTotal} cf={cfTotal} />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
          Streak Stats
        </h3>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <StatCard
            label="LC Max Streak"
            value={`${lcStreak.maxStreak}d`}
            sub={`${lcStreak.totalActiveDays} active days`}
          />
          <StatCard
            label="CF Max Streak"
            value={`${cfStreak.maxStreak}d`}
            sub={`${cfStreak.totalActiveDays} active days`}
          />
        </div>
        <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
          Questions Solved
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 p-4 text-center border border-amber-200/60 dark:border-amber-800/40">
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
              {lcTotal}
            </div>
            <div className="text-xs text-amber-500/80 mt-0.5">LeetCode</div>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 p-4 text-center border border-violet-200/60 dark:border-violet-800/40">
            <div className="text-3xl font-bold text-violet-600 dark:text-violet-400">
              {cfTotal}
            </div>
            <div className="text-xs text-violet-500/80 mt-0.5">Codeforces</div>
          </div>
        </div>
      </div>
    </div>
  );
}
