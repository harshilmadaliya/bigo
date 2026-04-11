import { db } from "@/db";
import {
  leetcodeContestStats,
  leetcodeContestsHistory,
  topicStats,
  leetCodeQuestionStats,
  dailySubmissionActivity,
  streakStats,
} from "@/db/schema";
import { LeetCodeFromatedData } from "@/types/LeetCodeDataTypes";
import { eq } from "drizzle-orm";

export async function syncLeetCodeData(
  profileId: number,
  data: LeetCodeFromatedData,
) {
  // await db.transaction(async (tx) => {
  // ===============================
  // ✅ 1. Contest Stats (UPSERT)
  // ===============================
  if (data.leetcodeContestStats) {
    await db
      .insert(leetcodeContestStats)
      .values({
        profileId,
        ...data.leetcodeContestStats,
      })
      .onConflictDoUpdate({
        target: leetcodeContestStats.profileId,
        set: data.leetcodeContestStats,
      });
  }

  // ===============================
  // ✅ 2. Contest History (DELETE + INSERT)
  // ===============================
  await db
    .delete(leetcodeContestsHistory)
    .where(eq(leetcodeContestsHistory.profileId, profileId));

  if (data.leetcodeContestsHistory?.length) {
    await db.insert(leetcodeContestsHistory).values(
      data.leetcodeContestsHistory.map((c: any) => ({
        profileId,
        title: c.title,
        startTime: c.startTime,
        ranking: c.ranking,
        rating: c.rating,
        problemsSolved: c.problemsSolved,
        totalProblems: c.totalProblems,
        finishTimeInSeconds: c.finishTimeInSeconds,
      })),
    );
  }

  // ===============================
  // ✅ 3. Topic Stats (OBJECT → ROWS)
  // ===============================
  await db.delete(topicStats).where(eq(topicStats.profileId, profileId));

  if (data.topicStats && Object.keys(data.topicStats).length) {
    const topicRows = Object.entries(data.topicStats).map(
      ([topicName, count]) => ({
        profileId,
        topicName,
        topicQuestionSolvedCount: Number(count),
      }),
    );
    // console.log(topicRows)
    await db.insert(topicStats).values(topicRows);
  }

  // ===============================
  // ✅ 4. Question Stats (UPSERT)
  // ===============================
  if (data.leetCodeQuestionStats) {
    await db
      .insert(leetCodeQuestionStats)
      .values({
        profileId,
        ...data.leetCodeQuestionStats,
      })
      .onConflictDoUpdate({
        target: leetCodeQuestionStats.profileId,
        set: data.leetCodeQuestionStats,
      });
  }

  // ===============================
  // ✅ 5. Daily Submission Activity
  // ===============================
  await db
    .delete(dailySubmissionActivity)
    .where(eq(dailySubmissionActivity.profileId, profileId));

  if (
    data.dailySubmissionActivity &&
    Object.keys(data.dailySubmissionActivity).length
  ) {
    const dailyRows = Object.entries(data.dailySubmissionActivity).map(
      ([timestamp, count]) => ({
        profileId,
        timestamp: Number(timestamp), // convert string → number
        submissionCount: Number(count), //  ensure number
      }),
    );
    // console.log("Daily Rows  " + dailyRows);

    await db.insert(dailySubmissionActivity).values(dailyRows);
  }

  // ===============================
  // ✅ 6. Streak Stats (UPSERT)
  // ===============================
  if (data.streakStats) {
    await db
      .insert(streakStats)
      .values({
        profileId,
        ...data.streakStats,
      })
      .onConflictDoUpdate({
        target: streakStats.profileId,
        set: data.streakStats,
      });
  }
}
