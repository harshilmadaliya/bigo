interface LCContestHistory {
  title: string;
  startTime: number;
  ranking: number;
  rating: number;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
}

export default function ContestTable({
  history,
}: {
  history: LCContestHistory[];
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
      <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
        Recent Contest Details
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
              <th className="pb-2 pr-4 font-semibold">Contest</th>
              <th className="pb-2 pr-4 font-semibold text-right">Rank</th>
              <th className="pb-2 pr-4 font-semibold text-right">Solved</th>
              <th className="pb-2 pr-4 font-semibold text-right">Time</th>
              <th className="pb-2 font-semibold text-right">Rating</th>
            </tr>
          </thead>
          <tbody>
            {history.length > 0 ? (
              history.map((c, i) => {
                const m = Math.floor(c.finishTimeInSeconds / 60);
                const sec = c.finishTimeInSeconds % 60;
                return (
                  <tr
                    key={i}
                    className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0"
                  >
                    <td className="py-2.5 pr-4 text-zinc-700 dark:text-zinc-300 font-medium max-w-[180px] truncate">
                      {c.title}
                    </td>
                    <td className="py-2.5 pr-4 text-right text-zinc-600 dark:text-zinc-400">
                      #{c.ranking.toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 text-right text-zinc-600 dark:text-zinc-400">
                      {c.problemsSolved}/{c.totalProblems}
                    </td>
                    <td className="py-2.5 pr-4 text-right text-zinc-400">
                      {m}m {sec}s
                    </td>
                    <td className="py-2.5 text-right font-bold text-amber-500">
                      {c.rating}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="py-6 text-center text-zinc-400">
                  No contest history available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
