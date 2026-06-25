"use client";

import { WorkspaceMemberInfo, WorkspacePlatformData } from "@/types/WorkspaceTypes";

type Props = {
  ownerUserId: string;
  ownerData: WorkspacePlatformData | null;
  members: (WorkspaceMemberInfo & { data: WorkspacePlatformData | null })[];
};

function cfRatingTitle(rating: number): string {
  if (rating >= 2400) return "Grandmaster";
  if (rating >= 2000) return "Candidate Master";
  if (rating >= 1800) return "Expert";
  if (rating >= 1600) return "Specialist";
  if (rating >= 1400) return "Pupil";
  if (rating >= 1200) return "Newbie";
  return "Unrated";
}

function MemberColumn({
  userId,
  name,
  highlight,
}: {
  userId: string;
  name: string | null;
  highlight?: boolean;
}) {
  const bg = highlight
    ? "bg-blue-50 dark:bg-blue-900/15"
    : "bg-white dark:bg-zinc-900/60";

  return (
    <div className={`p-3 text-center align-top border-l border-zinc-200 dark:border-zinc-700 ${bg}`}>
      <div className="mb-2">
        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[120px] mx-auto">
          {name || userId}
        </div>
        <div className="text-[11px] text-zinc-400">@{userId}</div>
        {highlight && (
          <span className="inline-block mt-1 text-[10px] font-medium text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
            You
          </span>
        )}
      </div>
    </div>
  );
}

function StatCell({ value }: { value: string }) {
  return (
    <td className="p-2.5 text-center text-sm font-semibold text-zinc-800 dark:text-zinc-200 border-t border-zinc-100 dark:border-zinc-800">
      {value}
    </td>
  );
}

function SectionRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
      <td className="sticky left-0 z-10 p-2.5 text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900 group-hover:bg-zinc-100 dark:group-hover:bg-zinc-800/50 transition-colors border-r border-zinc-200 dark:border-zinc-700 min-w-[160px]">
        {label}
      </td>
      {values.map((v , index)  => (
        <StatCell key={index} value={v} />
      ))}
    </tr>
  );
}

export default function WorkspaceComparisonTable({
  ownerUserId,
  ownerData,
  members,
}: Props) {
  const allColumns = [
    { userId: ownerUserId, name: "You", data: ownerData, highlight: true },
    ...members.map((m) => ({
      userId: m.userId,
      name: m.name,
      data: m.data,
      highlight: false,
    })),
  ];

  function col<T>(fn: (d: WorkspacePlatformData) => T): string[] {
    return allColumns.map((c) => {
      if (!c.data) return "-";
      const val = fn(c.data);
      return val != null ? String(val) : "-";
    });
  }

  const lcTotal = col((d) => d.leetcode?.leetCodeQuestionStats?.total);
  const lcEasy = col((d) => d.leetcode?.leetCodeQuestionStats?.easy);
  const lcMedium = col((d) => d.leetcode?.leetCodeQuestionStats?.medium);
  const lcHard = col((d) => d.leetcode?.leetCodeQuestionStats?.hard);
  const lcRating = col((d) => d.leetcode?.leetcodeContestStats?.contestRating);

  const cfCurrent = col((d) => d.codeforces?.codeforcesContestStats?.currentRating);
  const cfMax = col((d) => d.codeforces?.codeforcesContestStats?.maxRating);
  const cfAttended = col((d) => d.codeforces?.codeforcesContestStats?.contestsAttended);
  const cfBestRank = col((d) => d.codeforces?.codeforcesContestStats?.bestRank);
  const cfTitle = col((d) => {
    const r = d.codeforces?.codeforcesContestStats?.currentRating;
    return r ? cfRatingTitle(r) : "-";
  });

  const maxStreak = col((d) => {
    const lcS = d.leetcode?.streakStats?.maxStreak;
    const cfS = d.codeforces?.streakStats?.maxStreak;
    return Math.max(lcS || 0, cfS || 0) || null;
  });
  const activeDays = col((d) => {
    const lcD = d.leetcode?.streakStats?.totalActiveDays;
    const cfD = d.codeforces?.streakStats?.totalActiveDays;
    return Math.max(lcD || 0, cfD || 0) || null;
  });

  const hasAnyData = allColumns.some((c) => c.data !== null);

  if (!hasAnyData) {
    return (
      <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 text-sm">
        No platform data available. Connect LeetCode or Codeforces to see stats.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
      <table className="w-full min-w-[600px] table-fixed border-collapse">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 p-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 border-r border-b border-zinc-200 dark:border-zinc-700 min-w-[160px]">
              Stat
            </th>
            {allColumns.map((c) => (
              <th
                key={c.userId}
                className={`p-0 border-b border-zinc-200 dark:border-zinc-700 ${
                  c.highlight ? "bg-blue-50 dark:bg-blue-900/15" : "bg-zinc-100 dark:bg-zinc-800"
                }`}
              >
                <MemberColumn
                  userId={c.userId}
                  name={c.name}
                  highlight={c.highlight}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              colSpan={allColumns.length + 1}
              className="p-2 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10 border-b border-zinc-200 dark:border-zinc-700"
            >
              LeetCode
            </td>
          </tr>
          <SectionRow label="Total Solved" values={lcTotal} />
          <SectionRow label="Easy" values={lcEasy} />
          <SectionRow label="Medium" values={lcMedium} />
          <SectionRow label="Hard" values={lcHard} />
          <SectionRow label="Contest Rating" values={lcRating} />

          <tr>
            <td
              colSpan={allColumns.length + 1}
              className="p-2 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-900/10 border-b border-zinc-200 dark:border-zinc-700"
            >
              Codeforces
            </td>
          </tr>
          <SectionRow label="Current Rating" values={cfCurrent} />
          <SectionRow label="Max Rating" values={cfMax} />
          <SectionRow label="Title" values={cfTitle} />
          <SectionRow label="Contests Attended" values={cfAttended} />
          <SectionRow label="Best Rank" values={cfBestRank} />

          <tr>
            <td
              colSpan={allColumns.length + 1}
              className="p-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10 border-b border-zinc-200 dark:border-zinc-700"
            >
              Streaks
            </td>
          </tr>
          <SectionRow label="Max Streak" values={maxStreak} />
          <SectionRow label="Active Days" values={activeDays} />
        </tbody>
      </table>
    </div>
  );
}
