// services/leetcodeStats.ts

import {
  acSubmissionNum,
  ContestHistory,
  LCDailyActivity,
  LCTagStats,
  LeetCodeRawData,
  TagProblem,
} from "@/types/LeetCodeDataTypes";

// ==============================
// 🟢 1. Contest Stats
// ==============================
export function getLCContestStats(data: LeetCodeRawData) {
  const c = data.userContestRanking;
  if (!c) {
    return {
      contestAttend: 0,
      contestRating: 0,
      contestGlobalRanking: 0,
      totalParticipants: 0,
      contestTopPercentage: Math.round(0),
    };
  }

  return {
    contestAttend: c.attendedContestsCount || 0,
    contestRating: Math.round(c.rating || 0),
    contestGlobalRanking: c.globalRanking || 0,
    totalParticipants: 0,
    contestTopPercentage: Math.round(c.topPercentage || 0),
  };
}

// ==============================
// 🟢 2. Contest History
// ==============================
export function getLCContestsHistory(data: LeetCodeRawData) {
  return (data.userContestRankingHistory || [])
    .filter((c: ContestHistory) => c.attended)
    .map((c: ContestHistory) => ({
      title: c.contest.title,
      startTime: c.contest.startTime * 1000,
      ranking: c.ranking,
      rating: Math.round(c.rating),
      problemsSolved: c.problemsSolved,
      totalProblems: c.totalProblems,
      finishTimeInSeconds: c.finishTimeInSeconds,
    }));
}

// ==============================
// 🟢 3. Topic Stats
// ==============================
export function getLCTopicStats(data: LeetCodeRawData) {
  const topics = [
    ...(data.matchedUser?.tagProblemCounts?.fundamental || []),
    ...(data.matchedUser?.tagProblemCounts?.intermediate || []),
    ...(data.matchedUser?.tagProblemCounts?.advanced || []),
  ];

  const result: LCTagStats = {};

  for (const t of topics) {
    const key = t.tagName.toLowerCase().replace(/\s+/g, "_"); // 🔥 normalize
    result[key] = t.problemsSolved;
  }

  return result;
}

// ==============================
// 🟢 4. Question Stats
// ==============================
export function getLCQuestionStats(data: LeetCodeRawData) {
  const stats = data.matchedUser?.submitStats?.acSubmissionNum || [];
  const map = Object.fromEntries(
    stats.map((s: acSubmissionNum) => [s.difficulty.toLowerCase(), s.count]),
  );

  return {
    total: map.all || 0,
    easy: map.easy || 0,
    medium: map.medium || 0,
    hard: map.hard || 0,
  };
}

// ==============================
// 🟢 5. Daily Submission Activity
// ==============================
export function getLCDailySubmissionActivity(data: LeetCodeRawData) {
  const calendar = JSON.parse(
    data.matchedUser?.userCalendar?.submissionCalendar || "{}",
  ) as LCDailyActivity;

  // 🔥 return as-is (already correct format)
  return calendar as LCDailyActivity;
}

// ==============================
// 🟢 7. Streak Stats
// ==============================
export function getLCStreakStats(submissions: LCDailyActivity) {
  // ✅ 1. Get active timestamps (only days with submissions > 0)
  const activeDays = Object.entries(submissions)
    .filter(([_, count]) => count > 0)
    .map(([timestamp]) => Number(timestamp)); // seconds

  // ✅ 2. Sort timestamps
  activeDays.sort((a, b) => a - b);

  let maxStreak = 0;
  let current = 0;
  let prev: number | null = null;

  for (const ts of activeDays) {
    if (prev !== null && ts - prev === 86400) {
      // 🔥 consecutive day
      current++;
    } else {
      current = 1;
    }

    maxStreak = Math.max(maxStreak, current);
    prev = ts;
  }

  return {
    maxStreak,
    totalActiveDays: activeDays.length,
  };
}
