import { db } from "@/db";
import {
  codeforcesContestStats,
  codeforcesContestsHistory,
  topicStats,
  codeForcesQuestionStats,
  dailySubmissionActivity,
  streakStats,
} from "@/db/schema";
import { eq } from "drizzle-orm";

export async function saveCodeforcesData(profileId: number, apiData: any) {
  const data = apiData.data;

  await db.transaction(async (tx) => {
    // ===============================
    // 1. Contest Stats (ONE)
    // ===============================
    await tx
      .insert(codeforcesContestStats)
      .values({
        profileId,
        contestsAttended: data.codeforcesContestStats.contestsAttended,
        bestRank: data.codeforcesContestStats.bestRank,
        maxRating: data.codeforcesContestStats.maxRating,
        currentRating: data.codeforcesContestStats.currentRating,
        currentTitle: data.codeforcesContestStats.currentTitle,
      })
      .onConflictDoUpdate({
        target: codeforcesContestStats.profileId,
        set: {
          contestsAttended: data.codeforcesContestStats.contestsAttended,
          bestRank: data.codeforcesContestStats.bestRank,
          maxRating: data.codeforcesContestStats.maxRating,
          currentRating: data.codeforcesContestStats.currentRating,
          currentTitle: data.codeforcesContestStats.currentTitle,
        },
      });

    // ===============================
    // 2. Contest History (MANY)
    // ===============================
    if (data.codeforcesContestsHistory.length > 0) {
      await tx
        .insert(codeforcesContestsHistory)
        .values(
          data.codeforcesContestsHistory.map((c: any) => ({
            profileId,
            contestId: c.contestId,
            contestName: c.contestName,
            rank: c.rank,
            ratingUpdateTimeSeconds: c.ratingUpdateTimeSeconds,
            oldRating: c.oldRating,
            newRating: c.newRating,
          })),
        )
        .onConflictDoNothing();
    }

    // ===============================
    // 3. Topic Stats (OBJECT → ARRAY)
    // ===============================
    const topicEntries = Object.entries(data.topicStats);

    if (topicEntries.length > 0) {
      await tx.delete(topicStats).where(eq(topicStats.profileId, profileId)); // reset

      await tx.insert(topicStats).values(
        topicEntries.map(([topic, count]) => ({
          profileId,
          topicName: topic,
          topicQuestionSolvedCount: count as number,
        })),
      );
    }

    // ===============================
    // 4. Question Stats (ARRAY)
    // ===============================
    if (data.codeForcesQuestionStats.length > 0) {
      await tx
        .delete(codeForcesQuestionStats)
        .where(eq(codeForcesQuestionStats.profileId, profileId));

      await tx.insert(codeForcesQuestionStats).values(
        data.codeForcesQuestionStats.map((q: any) => ({
          profileId,
          rating: q.rating,
          solvedCount: q.solvedCount,
          total: q.total,
        })),
      );
    }

    // ===============================
    // 5. Daily Submission Activity (OBJECT → ARRAY)
    // ===============================
    const submissionEntries = Object.entries(data.dailySubmissionActivity);

    if (submissionEntries.length > 0) {
      await tx
        .delete(dailySubmissionActivity)
        .where(eq(dailySubmissionActivity.profileId, profileId));

      await tx.insert(dailySubmissionActivity).values(
        submissionEntries.map(([timestamp, count]) => ({
          profileId,
          timestamp: Number(timestamp),
          submissionCount: count as number,
        })),
      );
    }

    // ===============================
    // 7. Streak Stats (ONE)
    // ===============================
    await tx
      .insert(streakStats)
      .values({
        profileId,
        maxStreak: data.streakStats.maxStreak,
        totalActiveDays: data.streakStats.totalActiveDays,
      })
      .onConflictDoUpdate({
        target: streakStats.profileId,
        set: {
          maxStreak: data.streakStats.maxStreak,
          totalActiveDays: data.streakStats.totalActiveDays,
        },
      });
  });
}
