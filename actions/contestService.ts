import { getContestsFromDB, getLastUpdated, saveContestsToDB } from "@/actions/contestsReadAndWrite";
import { getCodeforcesContests } from "../lib/contests/codeforcesContest";
import { getLeetCodeContests } from "../lib/contests/leetcodeContest";


export async function getContestsService() {
  const lastUpdated = await getLastUpdated();

  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  // ✅ Only fetch once per day
  if (!lastUpdated || new Date(lastUpdated) < todayStart) {
    const [cf, lc] = await Promise.all([
      getCodeforcesContests(),
      getLeetCodeContests(),
    ]);

    const all = [...cf, ...lc];

    await saveContestsToDB(all);

    return all;
  }

  // else fetch from DB
  return await getContestsFromDB();
}