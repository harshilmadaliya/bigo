import SparkLine from "./SparkLine";
import StatCard from "./StatCard";
import ContestRow from "./ContestRow";

interface LCContestHistory {
  title: string;
  startTime: number;
  ranking: number;
  rating: number;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
}

interface CFContestHistory {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

export default function ContestSection({
  lc,
  cf,
  contestTab,
  setContestTab,
}: {
  lc: {
    leetcodeContestStats: {
      contestAttend: number;
      contestRating: number;
      contestGlobalRanking: number;
      totalParticipants: number;
      contestTopPercentage: number;
    };
    leetcodeContestsHistory: LCContestHistory[];
  };
  cf: {
    codeforcesContestStats: {
      contestsAttended: number;
      bestRank: number;
      maxRating: number;
      currentRating: number;
      currentTitle: string;
    };
    codeforcesContestsHistory: CFContestHistory[];
  };
  contestTab: "lc" | "cf";
  setContestTab: (t: "lc" | "cf") => void;
}) {
  const lcRatings = lc.leetcodeContestsHistory.map((c) => c.rating).reverse();
  const cfRatings = cf.codeforcesContestsHistory.map((c) => c.newRating);

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
          Contest Performance
        </h2>
        <div className="flex gap-1.5 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
          <button
            onClick={() => setContestTab("lc")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-all duration-200 ${
              contestTab === "lc"
                ? "bg-white dark:bg-zinc-700 text-amber-600 dark:text-amber-400 shadow-sm"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            LeetCode
          </button>
          <button
            onClick={() => setContestTab("cf")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-all duration-200 ${
              contestTab === "cf"
                ? "bg-white dark:bg-zinc-700 text-violet-600 dark:text-violet-400 shadow-sm"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            Codeforces
          </button>
        </div>
      </div>

      {contestTab === "lc" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            <StatCard
              label="Contests"
              value={lc.leetcodeContestStats.contestAttend || lc.leetcodeContestsHistory.length}
              sub="attended"
            />
            <StatCard
              label="Best rank"
              value={`#${Math.min(...lc.leetcodeContestsHistory.map((c) => c.ranking)).toLocaleString()}`}
              sub="global"
            />
            <StatCard
              label="Rating"
              value={lc.leetcodeContestStats.contestRating || lc.leetcodeContestsHistory[0]?.rating || "—"}
              sub={`Top ${lc.leetcodeContestStats.contestTopPercentage || "?"}%`}
            />
          </div>
          {lcRatings.length > 1 && <div className="mb-4"><SparkLine values={lcRatings} color="#F59E0B" /></div>}
          <p className="text-xs font-medium text-zinc-500 mb-2">Recent contests</p>
          {lc.leetcodeContestsHistory.length > 0 ? (
            lc.leetcodeContestsHistory.map((c, i) => {
              const prev = lc.leetcodeContestsHistory[i + 1];
              const delta = prev ? c.rating - prev.rating : 0;
              return (
                <ContestRow
                  key={i}
                  name={c.title}
                  date={new Date(c.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  rank={c.ranking}
                  delta={delta}
                  rating={c.rating}
                />
              );
            })
          ) : (
            <p className="text-sm text-zinc-400 text-center py-4">No contest data available</p>
          )}
        </>
      )}

      {contestTab === "cf" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <StatCard
              label="Contests"
              value={cf.codeforcesContestStats.contestsAttended || cf.codeforcesContestsHistory.length}
              sub="attended"
            />
            <StatCard
              label="Best rank"
              value={`#${(cf.codeforcesContestStats.bestRank || Math.min(...cf.codeforcesContestsHistory.map((c) => c.rank))).toLocaleString()}`}
            />
            <StatCard
              label="Max rating"
              value={cf.codeforcesContestStats.maxRating || Math.max(...cf.codeforcesContestsHistory.map((c) => c.newRating))}
            />
            <StatCard
              label="Title"
              value={cf.codeforcesContestStats.currentTitle || "—"}
              sub={`rating: ${cf.codeforcesContestStats.currentRating || cf.codeforcesContestsHistory[0]?.newRating || "—"}`}
            />
          </div>
          {cfRatings.length > 1 && <div className="mb-4"><SparkLine values={cfRatings} color="#8B5CF6" /></div>}
          <p className="text-xs font-medium text-zinc-500 mb-2">Recent contests</p>
          {cf.codeforcesContestsHistory.length > 0 && cf.codeforcesContestsHistory[0].contestName ? (
            cf.codeforcesContestsHistory.map((c, i) => (
              <ContestRow
                key={i}
                name={c.contestName}
                date={new Date(c.ratingUpdateTimeSeconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                rank={c.rank}
                delta={c.newRating - c.oldRating}
                rating={c.newRating}
              />
            ))
          ) : (
            <p className="text-sm text-zinc-400 text-center py-4">No contest data available</p>
          )}
        </>
      )}
    </div>
  );
}
