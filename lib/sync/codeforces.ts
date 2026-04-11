import { db } from "@/db";
import {
  codeforcesContestStats,
  codeforcesContestsHistory,
  topicStats,
  codeForcesQuestionStats,
  dailySubmissionActivity,
  streakStats,
} from "@/db/schema";
import { CFFormatedData } from "@/types/CodeForcesProblemSetType";
import { eq } from "drizzle-orm";

export async function syncCodeforcesData(
  profileId: number,
  data: CFFormatedData,
) {
  //   await db.transaction(async (tx) => {
  // ===============================
  // ✅ 1. Contest Stats (UPSERT)
  // ===============================
  await db
    .insert(codeforcesContestStats)
    .values({ profileId, ...data.codeforcesContestStats })
    .onConflictDoUpdate({
      target: codeforcesContestStats.profileId,
      set: data.codeforcesContestStats,
    });

  // ===============================
  // ✅ 2. Contest History (DELETE + INSERT)
  // ===============================
  await db
    .delete(codeforcesContestsHistory)
    .where(eq(codeforcesContestsHistory.profileId, profileId));

  const contestValues = data.codeforcesContestsHistory.map((c: any) => ({
    profileId,
    contestId: c.contestId,
    contestName: c.contestName,
    rank: c.rank,
    oldRating: c.oldRating,
    newRating: c.newRating,
    ratingUpdateTimeSeconds: c.ratingUpdateTimeSeconds,
  }));
  if (contestValues.length) {
    await db.insert(codeforcesContestsHistory).values(contestValues);
  }

  // topics
  await db.delete(topicStats).where(eq(topicStats.profileId, profileId));

  await db.insert(topicStats).values(
    Object.entries(data.topicStats).map(([k, v]) => ({
      profileId,
      topicName: k,
      topicQuestionSolvedCount: v as number,
    })),
  );

  // question stats
  await db
    .delete(codeForcesQuestionStats)
    .where(eq(codeForcesQuestionStats.profileId, profileId));

  const values = data.codeForcesQuestionStats.map((item) => ({
    ...item,
    profileId,
  }));

  if (values.length) {
    await db.insert(codeForcesQuestionStats).values(values);
  }

  // daily
  await db
    .delete(dailySubmissionActivity)
    .where(eq(dailySubmissionActivity.profileId, profileId));

  await db.insert(dailySubmissionActivity).values(
    Object.entries(data.dailySubmissionActivity).map(([t, c]) => ({
      profileId,
      timestamp: Number(t),
      submissionCount: c as number,
    })),
  );

  // streak
  await db
    .insert(streakStats)
    .values({ profileId, ...data.streakStats })
    .onConflictDoUpdate({
      target: streakStats.profileId,
      set: data.streakStats,
    });
}
