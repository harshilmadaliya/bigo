import Heatmap from "./Heatmap";

export default function ActivitySection({
  heatTab,
  setHeatTab,
  lcActivity,
  cfActivity,
}: {
  heatTab: "lc" | "cf" | "all";
  setHeatTab: (t: "lc" | "cf" | "all") => void;
  lcActivity: Record<string, number>;
  cfActivity: Record<string, number>;
}) {
  const greenPal = ["#f4f4f5", "#C0DD97", "#639922", "#3B6D11", "#173404"];
  const purpPal = ["#f4f4f5", "#DDD6FE", "#8B5CF6", "#5B21B6", "#2E1065"];

  const heatActivity =
    heatTab === "lc"
      ? lcActivity
      : heatTab === "cf"
        ? cfActivity
        : { ...lcActivity, ...cfActivity };
  const heatPal = heatTab === "cf" ? purpPal : greenPal;

  const label =
    heatTab === "lc"
      ? "LeetCode"
      : heatTab === "cf"
        ? "Codeforces"
        : "Combined";

  const tabs = [
    { key: "lc" as const, label: "LeetCode" },
    { key: "cf" as const, label: "Codeforces" },
    { key: "all" as const, label: "Combined" },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
          Solve Activity
        </h2>
        <div className="flex gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setHeatTab(t.key)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-all duration-200 ${
                heatTab === t.key
                  ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-zinc-400 mb-3">
        Last 6 months — {label}
      </p>
      <Heatmap activity={heatActivity} palette={heatPal} />
      <div className="flex items-center gap-1.5 mt-3">
        <span className="text-xs text-zinc-400">Less</span>
        {heatPal.map((c, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-[2px]"
            style={{ background: c }}
          />
        ))}
        <span className="text-xs text-zinc-400">More</span>
      </div>
    </div>
  );
}
