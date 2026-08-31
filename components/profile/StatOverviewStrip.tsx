"use client";

import { UserData } from "@/lib/profile/types";
import StatCard from "./StatCard";

interface StatOverviewStripProps {
  data: UserData;
}

export default function StatOverviewStrip({ data }: StatOverviewStripProps) {
  const leetcode = data?.leetcode ?? {};
  const codeforces = data?.codeforces ?? {};

  const lcStats = leetcode?.leetcodeContestStats ?? {};
  const lcQStats = leetcode?.leetCodeQuestionStats ?? {};
  const cfStats = codeforces?.codeforcesContestStats ?? {};

  const lcTotal = lcQStats?.total ?? 0;
  const cfRating = cfStats?.currentRating ?? 0;
  const cfTitle = cfStats?.currentTitle ?? '';
  const lcContestRating = Math.round(lcStats?.contestRating ?? 0);
  const lcTopPct = lcStats?.contestTopPercentage ?? 0;
  const lcContests = lcStats?.contestAttend ?? 0;
  const cfBestRank = cfStats?.bestRank ?? 0;

  const lcStreak = leetcode?.streakStats?.maxStreak ?? 0;
  const cfStreak = codeforces?.streakStats?.maxStreak ?? 0;
  const bestStreak = Math.max(lcStreak, cfStreak) || 0;
  const bestStreakPlatform = lcStreak >= cfStreak ? 'LeetCode' : 'Codeforces';

  return (
    <>
    <div className="grid grid-cols-4 gap-3.5 max-md:grid-cols-2 mb-3  pb-6 border-b border-[var(--border-soft)]">
      <StatCard
        label="Total Solved"
        value={lcTotal}
        sub="across LeetCode"
      />
      <StatCard
        label="CF Rating"
        value={cfRating}
        sub={`${cfTitle || 'Unrated'} · best rank ${(cfBestRank ?? 0).toLocaleString()}`}
        accentColor="var(--cf)"
      />
      <StatCard
        label="LC Contest Rating"
        value={lcContestRating}
        sub={`top ${lcTopPct}% · ${lcContests} contests`}
        accentColor="var(--lc)"
      />
      <StatCard
        label="Longest Streak"
        value={bestStreak}
        sub={`days, on ${bestStreakPlatform}`}
      />
    </div>
    {/* <div>
      <hr />
    </div> */}
    </>
  );
}
