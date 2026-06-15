"use client";

import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CooldownButton from "./CooldownButton";
import { triggerRefresh, getLastRefresh } from "@/actions/refresh";
import ProfileHeader from "./profile/ProfileHeader";
import StatCard from "./profile/StatCard";
import ContestSection from "./profile/ContestSection";
import DifficultyTopics from "./profile/DifficultyTopics";
import ActivitySection from "./profile/ActivitySection";
import PlatformStreak from "./profile/PlatformStreak";
import ContestTable from "./profile/ContestTable";

const emptyData = {
  userData: {
    codeforces: {
      codeforcesContestStats: {
        contestsAttended: 0, bestRank: 0, maxRating: 0, currentRating: 0, currentTitle: "",
      },
      codeforcesContestsHistory: [{
        contestId: 0, contestName: "", handle: "", rank: 0, ratingUpdateTimeSeconds: 0, oldRating: 0, newRating: 0,
      }],
      topicStats: { "": 0 },
      codeForcesQuestionStats: [{ rating: 0, solvedCount: 0, total: 0 }],
      dailySubmissionActivity: { "": 0 },
      streakStats: { maxStreak: 0, totalActiveDays: 0 },
    },
    leetcode: {
      leetcodeContestStats: {
        contestAttend: 0, contestRating: 0, contestGlobalRanking: 0, totalParticipants: 0, contestTopPercentage: 0,
      },
      leetcodeContestsHistory: [{
        title: "", startTime: 0, ranking: 0, rating: 0, problemsSolved: 0, totalProblems: 0, finishTimeInSeconds: 0,
      }],
      topicStats: { "": 0 },
      leetCodeQuestionStats: { total: 0, easy: 0, medium: 0, hard: 0 },
      dailySubmissionActivity: { "": 0 },
      streakStats: { maxStreak: 0, totalActiveDays: 0 },
    },
    userId: "",
  },
};

type UserProfileProps = {
  userProfile: string;
  userData: UserDataType;
  userDetails: UserDetails;
};

const UserProfile = ({ userProfile, userData, userDetails }: UserProfileProps) => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [lastRefresh, setLastRefresh] = useState<any>(null);
  const [contestTab, setContestTab] = useState<"lc" | "cf">("lc");
  const [topicTab, setTopicTab] = useState<"lc" | "cf">("lc");
  const [heatTab, setHeatTab] = useState<"lc" | "cf" | "all">("lc");

  const data = userData.userData;
  const lc = data.leetcode || emptyData.userData.leetcode;
  const cf = data.codeforces || emptyData.userData.codeforces;
  const lcTotal = lc.leetCodeQuestionStats.total;
  const cfTotal = cf.codeForcesQuestionStats.reduce((sum: number, s: { solvedCount: number }) => sum + s.solvedCount, 0);
  const totalSolved = lcTotal + cfTotal;

  useEffect(() => {
    const fetchData = async () => {
      const lastRefresh = await getLastRefresh(userDetails.email);
      setLastRefresh(lastRefresh);
    };
    fetchData();
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100/50 dark:from-zinc-950 dark:to-zinc-900">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-5 animate-pulse">
          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6">
            <div className="flex gap-4 items-start mb-4">
              <div className="w-20 h-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-48 rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-32 rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-64 rounded bg-zinc-200 dark:bg-zinc-700" />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6">
            <div className="h-4 w-1/4 rounded bg-zinc-200 dark:bg-zinc-700 mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100/50 dark:from-zinc-950 dark:to-zinc-900">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">

        <ProfileHeader
          userDetails={userDetails}
          userProfile={userProfile}
          session={session}
          lcStreak={lc.streakStats}
        />

        <div className="flex items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
            <StatCard label="Total solved" value={totalSolved} sub="both platforms" accent />
            <StatCard label="LC streak" value={`${lc.streakStats.maxStreak}d`} sub={`${lc.streakStats.totalActiveDays} active days`} />
            <StatCard
              label="LC Rating"
              value={lc.leetcodeContestStats.contestRating || lc.leetcodeContestsHistory[0]?.rating || "—"}
              sub={`Top ${lc.leetcodeContestStats.contestTopPercentage || "?"}%`}
            />
            <StatCard
              label="CF Rating"
              value={cf.codeforcesContestStats.currentRating || cf.codeforcesContestsHistory[0]?.newRating || "—"}
              sub={cf.codeforcesContestStats.currentTitle}
            />
          </div>
          <div className="shrink-0">
            <CooldownButton
              cooldownTime={50000}
              lastRefresh={lastRefresh}
              onClick={async () => {
                const res = await triggerRefresh(
                  userDetails.email,
                  userDetails.leetcodeProfile,
                  userDetails.codeforcesProfile,
                  50000,
                );
                if (res?.success) {
                  router.refresh();
                }
              }}
            />
          </div>
        </div>

        <ContestSection
          lc={lc}
          cf={cf}
          contestTab={contestTab}
          setContestTab={setContestTab}
        />

        <DifficultyTopics
          lc={lc}
          cf={cf}
          topicTab={topicTab}
          setTopicTab={setTopicTab}
        />

        <ActivitySection
          heatTab={heatTab}
          setHeatTab={setHeatTab}
          lcActivity={lc.dailySubmissionActivity}
          cfActivity={cf.dailySubmissionActivity}
        />

        <PlatformStreak
          lcTotal={lcTotal}
          cfTotal={cfTotal}
          lcStreak={lc.streakStats}
          cfStreak={cf.streakStats}
        />

        <ContestTable history={lc.leetcodeContestsHistory} />

      </div>
    </div>
  );
};

export default UserProfile;
