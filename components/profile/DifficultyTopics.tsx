import BarRow from "./BarRow";

export default function DifficultyTopics({
  lc,
  cf,
  topicTab,
  setTopicTab,
}: {
  lc: {
    leetCodeQuestionStats: { total: number; easy: number; medium: number; hard: number };
    topicStats: Record<string, number>;
  };
  cf: {
    codeForcesQuestionStats: Array<{ rating: number; solvedCount: number; total: number }>;
    topicStats: Record<string, number>;
  };
  topicTab: "lc" | "cf";
  setTopicTab: (t: "lc" | "cf") => void;
}) {
  const ratingColor: Record<string, string> = {
    "800": "#94A3B8",
    "900": "#4ade80",
    "1000": "#16a34a",
    "1100": "#3b82f6",
    "1200": "#2563eb",
    "1300": "#7c3aed",
  };

  const lcTopics = Object.entries(lc.topicStats)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 10)
    .map(([k, v]) => ({ name: k.replace(/_/g, " "), count: v }));

  const cfTopics = Object.entries(cf.topicStats)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 10)
    .map(([k, v]) => ({ name: k, count: v }));

  const activeTopics = topicTab === "lc" ? lcTopics : cfTopics;
  const topicMax = activeTopics[0]?.count || 1;
  const cfQMax = Math.max(...cf.codeForcesQuestionStats.map((s) => s.solvedCount), 1);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
          Difficulty Breakdown
        </h3>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
          LeetCode
        </p>
        <BarRow label="Easy" count={lc.leetCodeQuestionStats.easy} max={lc.leetCodeQuestionStats.total || 1} color="#16a34a" labelClass="text-emerald-600 dark:text-emerald-400 font-medium" />
        <BarRow label="Medium" count={lc.leetCodeQuestionStats.medium} max={lc.leetCodeQuestionStats.total || 1} color="#d97706" labelClass="text-amber-600 dark:text-amber-400 font-medium" />
        <BarRow label="Hard" count={lc.leetCodeQuestionStats.hard} max={lc.leetCodeQuestionStats.total || 1} color="#dc2626" labelClass="text-red-600 dark:text-red-400 font-medium" />

        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2 mt-4">
          Codeforces by rating
        </p>
        {cf.codeForcesQuestionStats.length > 0 && cf.codeForcesQuestionStats[0].total > 0 ? (
          cf.codeForcesQuestionStats.map((s) => (
            <BarRow
              key={s.rating}
              label={String(s.rating)}
              count={s.solvedCount}
              max={cfQMax}
              color={ratingColor[String(s.rating)] || "#8B5CF6"}
              labelClass="text-zinc-500 font-medium"
            />
          ))
        ) : (
          <p className="text-xs text-zinc-400 py-2">No data available</p>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            Topic Breakdown
          </h3>
          <div className="flex gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
            <button
              onClick={() => setTopicTab("lc")}
              className={`text-[10px] font-semibold px-2.5 py-1 rounded-md transition-all duration-200 ${
                topicTab === "lc"
                  ? "bg-white dark:bg-zinc-700 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              LC
            </button>
            <button
              onClick={() => setTopicTab("cf")}
              className={`text-[10px] font-semibold px-2.5 py-1 rounded-md transition-all duration-200 ${
                topicTab === "cf"
                  ? "bg-white dark:bg-zinc-700 text-violet-600 dark:text-violet-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              CF
            </button>
          </div>
        </div>
        {activeTopics.length > 0 && activeTopics[0].count > 0 ? (
          activeTopics.map((t: any) => (
            <BarRow
              key={t.name}
              label={t.name}
              count={t.count}
              max={topicMax}
              color={topicTab === "lc" ? "#F59E0B" : "#8B5CF6"}
            />
          ))
        ) : (
          <p className="text-xs text-zinc-400 py-2">No topic data available</p>
        )}
      </div>
    </div>
  );
}
