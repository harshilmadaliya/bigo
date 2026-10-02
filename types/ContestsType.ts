export type ContestType = {
  platform: "codeforces" | "leetcode";
  name: string;
  startTime: number;
  duration: number;
  url: string;
  contestCode : string
};

type leetCodeAllContest = {
   title: string,
   startTime: number,
   duration: number,
   titleSlug: string
}
export type LeetcodeContestRawData = {
  data : {
    allContests : leetCodeAllContest[]
  }
}

type codeForcesAllContest = {
  id: number,
  name: string,
  type: string,
  phase: string,
  frozen: boolean,
  durationSeconds: number,
  startTimeSeconds: EpochTimeStamp,
  relativeTimeSeconds: number
}
export type CodeforcesContestRawData = {
  status : string,
  result : codeForcesAllContest[]
}
