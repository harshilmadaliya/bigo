import { ContestType, LeetcodeContestRawData } from "@/types/ContestsType";
import { getLastTwoMonthsRange } from "./contestFilter";
import axios from "axios";

export async function getLeetCodeContests(): Promise<ContestType[]> {
  const query = `
        query {
          allContests {
            title
            startTime
            duration
            titleSlug
          }
        }
      `;
  const res = await axios.post("https://leetcode.com/graphql", {
    query,
  }) ;

  const json = await res.data as LeetcodeContestRawData;

  const { start, end } = getLastTwoMonthsRange();

  const result: ContestType[] = [];
  

  for (const contest  of json.data.allContests) {
    const startTime = contest.startTime * 1000;

    // if (startTime > end) continue;
    if (startTime < start) break;

    result.push({
      platform: "leetcode",
      name: contest.title,
      startTime,
      duration: contest.duration,
      contestCode : contest.titleSlug,
      url: `https://leetcode.com/contest/${contest.titleSlug}`,
    });
  }

  return result;
}
