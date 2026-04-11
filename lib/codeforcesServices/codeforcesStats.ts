// /lib/codeforces/codeforcesStats.js

type TopicStats = {
  [key: string]: number;
}

type QuestionStats = {
    total : number;
    rating : number;
    solvedCount : number
}

type DailyActivity = {
    [timeStamp : EpochTimeStamp] : number;
    // solvedCount : number
}



import { codeForcesUserRating, codeForcesUserSubmission } from "@/types/CodeForcesProblemSetType";

// ===============================
// 🔹 1. Preprocess (DEDUP CORE)
// ===============================
// export function preprocessSubmissions(submissions : codeForcesUserSubmission[]) {
//   const solvedMap = new Map();

//   for (const sub of submissions) {
//     const { contestId, index } = sub.problem || {};
//     if (!contestId || !index) continue;

//     const key = `${contestId}-${index}`;

//     if (sub.verdict === "OK") {
//       if (!solvedMap.has(key)) {
//         solvedMap.set(key, sub);
//       } else {
//         // keep earliest AC
//         if (
//           sub.creationTimeSeconds <
//           solvedMap.get(key).creationTimeSeconds
//         ) {
//           solvedMap.set(key, sub);
//         }
//       }
//     }
//   }

//   return {
//     solvedProblems: Array.from(solvedMap.values()),
//     allSubmissions: submissions,
//   };
// }

// ===============================
// 🔹 2. Contest Stats
// ===============================
export function getContestStats(ratingData : codeForcesUserRating[]) {
  if (!ratingData.length) {
    return {
      contestsAttended: 0,
      bestRank: 0,
      maxRating: 0,
      currentRating: 0,
      currentTitle: "Unrated",
    };
  }

  const contestsAttended = ratingData.length;
  const bestRank = Math.min(...ratingData.map(c => c.rank));
  const maxRating = Math.max(...ratingData.map(c => c.newRating));
  const currentRating = ratingData[ratingData.length - 1].newRating;

  function getTitle(rating : number) {
    if (rating >= 2400) return "Grandmaster";
    if (rating >= 2100) return "Master";
    if (rating >= 1900) return "Candidate Master";
    if (rating >= 1600) return "Expert";
    if (rating >= 1400) return "Specialist";
    if (rating >= 1200) return "Pupil";
    return "Newbie";
  }

  return {
    contestsAttended,
    bestRank,
    maxRating,
    currentRating,
    currentTitle: getTitle(currentRating),
  };
}

// ===============================
// 🔹 3. Contest History
// ===============================
export function getContestHistory(ratingData : codeForcesUserRating[]) {
  return ratingData.map(c => ({
    contestId: c.contestId,
    contestName: c.contestName,
    rank: c.rank,
    ratingUpdateTimeSeconds: c.ratingUpdateTimeSeconds,
    oldRating: c.oldRating,
    newRating: c.newRating,
  }));
}

// ===============================
// 🔹 4. Topic Stats
// ===============================
export function getTopicStats(solvedProblems : codeForcesUserSubmission[]) {
  const topicMap = {} as TopicStats;

  for (const sub of solvedProblems) {
    for (const tag of sub.problem.tags) {
      topicMap[tag] = (topicMap[tag] || 0) + 1 ;
    }
  }

  return topicMap;
}

// ===============================
// 🔹 5. Question Stats
// ===============================
export function getCodeforcesQuestionStats(submissions : codeForcesUserSubmission[]) {
  const solvedMap = new Map(); // unique solved problems

  // 🔹 Step 1: Deduplicate solved problems
  for (const sub of submissions) {
    if (sub.verdict !== "OK") continue;

    const { contestId, index } = sub.problem || {};
    if (!contestId || !index ) continue;

    const key = `${contestId}-${index}`;

    // keep only one (earliest or first)
    if (!solvedMap.has(key)) {
      solvedMap.set(key, sub);
    }
  }

  const solvedProblems = Array.from(solvedMap.values());

  // 🔹 Step 2: Count per rating
  const ratingMap = {} as QuestionStats[];

  for (const sub of solvedProblems) {
    const rating = sub.problem.rating;

    // ❗ skip only here (not earlier)
    if (!rating) continue;

    if (!ratingMap[rating]) {
      ratingMap[rating] = {
        rating,
        solvedCount: 0,
        total: 0, // will assign later
      };
    }

    ratingMap[rating].solvedCount++;
  }

  // 🔹 Step 3: Total solved (global)
  const totalSolved = solvedProblems.length;

  // 🔹 Step 4: Assign total to each entry
  const result = Object.values(ratingMap).map(item => ({
    ...item,
    total: totalSolved,
  }));

  // 🔹 Step 5: Sort by rating
  result.sort((a, b) => a.rating - b.rating);

  return result;
}

// ===============================
// 🔹 6. Daily Submission Activity
// ===============================
export function getDailySubmissionActivity(submissions : codeForcesUserSubmission[]) {
  const activity = {} as DailyActivity;

  for (const sub of submissions) {
    const day = Math.floor(sub.creationTimeSeconds / 86400) * 86400;
    activity[day] = (activity[day] || 0) + 1;
  }

  return activity;
}

// ===============================
// 🔹 7. Daily Solved Activity
// ===============================
// export function getDailySolvedActivity(solvedProblems : codeForcesUserSubmission[]) {
//   const activity = {} as DailyActivity;

//   for (const sub of solvedProblems) {
//     const day = Math.floor(sub.creationTimeSeconds / 86400) * 86400;
//     activity[day] = (activity[day] || 0) + 1;
//   }

//   return activity;
// }

// ===============================
// 🔹 8. Streak Stats
// ===============================
export function getStreakStats(solvedProblems : codeForcesUserSubmission[]) {
  const daysSet = new Set<number>();

  for (const sub of solvedProblems) {
    const day = Math.floor(sub.creationTimeSeconds / 86400);
    daysSet.add(day);
  }

  const days = Array.from(daysSet).sort((a, b) => a - b);

  let maxStreak = 0;
  let curr = 1;

  for (let i = 1; i < days.length; i++) {
    if (days[i] === days[i - 1] + 1) {
      curr++;
    } else {
      maxStreak = Math.max(maxStreak, curr);
      curr = 1;
    }
  }

  maxStreak = Math.max(maxStreak, curr);

  return {
    maxStreak,
    totalActiveDays: daysSet.size,
  };
}