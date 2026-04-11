// lib/fetchers.ts

import {
  getCodeforcesQuestionStats,
  getContestHistory,
  getContestStats,
  getDailySubmissionActivity,
  getStreakStats,
  getTopicStats,
} from "@/lib/codeforcesServices/codeforcesStats";
import {
  getLCContestsHistory,
  getLCContestStats,
  getLCDailySubmissionActivity,
  getLCQuestionStats,
  getLCStreakStats,
  getLCTopicStats,
} from "@/lib/leetcodeServices/leetcodeStats";
import {
  codeForcesUserRating,
  codeForcesUserSubmission,
} from "@/types/CodeForcesProblemSetType";
import { LeetCodeFromatedData } from "@/types/LeetCodeDataTypes";
import { getCodeforcesData, getLeetCodeData } from "@/utils/cache";

export async function fetchPlatformData(platform: string, handle: string) {
  if (platform === "leetcode") return fetchLeetCode(handle);
  if (platform === "codeforces") return fetchCodeforces(handle);
}

async function fetchLeetCode(handle: string) {
  const rawData = await getLeetCodeData(handle);
  // ✅ 2. Transform
  const dailySubmissionActivity = getLCDailySubmissionActivity(rawData);

  return {
    leetcodeContestStats: getLCContestStats(rawData),
    leetcodeContestsHistory: getLCContestsHistory(rawData),
    topicStats: getLCTopicStats(rawData),
    leetCodeQuestionStats: getLCQuestionStats(rawData),
    dailySubmissionActivity: getLCDailySubmissionActivity(rawData),
    streakStats: getLCStreakStats(dailySubmissionActivity),
  };
}

async function fetchCodeforces(handle: string) {
  // ratingData(Contest) -- submissions(User specific Submission)
  const data = await getCodeforcesData(handle); // Fetch From CodeForces Api

  const submissions = data.submissions as codeForcesUserSubmission[];
  const ratingData = data.ratingData as codeForcesUserRating[];
  // console.log("rating Data" + ratingData);

  const { solvedSubmissionProblems, allSubmissions } =
    preprocessSubmissions(submissions);

  function preprocessSubmissions(submissions: codeForcesUserSubmission[]) {
    const solvedMap = new Map(); // unique solved problems
    const allSubmissions = submissions;

    for (const sub of submissions) {
      const { contestId, index } = sub.problem;
      if (!contestId || !index) continue;

      const key = `${contestId}-${index}`;

      // store only FIRST accepted submission (or earliest)
      if (sub.verdict === "OK") {
        if (!solvedMap.has(key)) {
          solvedMap.set(key, sub);
        } else {
          // keep earliest submission
          if (
            sub.creationTimeSeconds < solvedMap.get(key).creationTimeSeconds
          ) {
            solvedMap.set(key, sub);
          }
        }
      }
    }
    return {
      solvedSubmissionProblems: Array.from(solvedMap.values()), // UNIQUE solved
      allSubmissions,
    };
  }

  return {
    // Profile Info....
    codeforcesContestStats: {
      contestsAttended: getContestStats(ratingData).contestsAttended,
      bestRank: getContestStats(ratingData).bestRank,
      maxRating: getContestStats(ratingData).maxRating,
      currentRating: getContestStats(ratingData).currentRating,
      currentTitle: getContestStats(ratingData).currentTitle,
    },
    codeforcesContestsHistory: getContestHistory(ratingData),

    topicStats: getTopicStats(
      preprocessSubmissions(submissions).solvedSubmissionProblems,
    ),

    codeForcesQuestionStats: getCodeforcesQuestionStats(submissions),

    dailySubmissionActivity: getDailySubmissionActivity(submissions),

    streakStats: getStreakStats(
      preprocessSubmissions(submissions).solvedSubmissionProblems,
    ),
  };
}
