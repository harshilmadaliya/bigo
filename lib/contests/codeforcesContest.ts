import { CodeforcesContestRawData, ContestType } from "@/types/ContestsType";
import { getLastTwoMonthsRange } from "./contestFilter";
import axios from "axios";

export async function getCodeforcesContests(): Promise<ContestType[]> {
  const res = await axios.get("https://codeforces.com/api/contest.list");
  const data = await res.data as CodeforcesContestRawData;

  const { start, end } = getLastTwoMonthsRange();

  const result: ContestType[] = [];

  for (const contest of data.result) {
    const startTime = contest.startTimeSeconds * 1000;

    // Skip future contests
    // if (startTime > end) continue;

    // Break when older than 2 months
    if (startTime < start) break;

    result.push({
      platform: "codeforces",
      contestCode : `${contest.id}`,
      name: contest.name,
      startTime,
      duration: contest.durationSeconds,
      url: `https://codeforces.com/contest/${contest.id}`,
    });
  }

  return result;
}