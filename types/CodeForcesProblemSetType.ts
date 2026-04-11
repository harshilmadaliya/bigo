export type CodeForcesProblem = {
  contestId: number;
  index: string;
  name: string;
  type: string;
  points: number;
  rating: number;
  tags: string[];
};

export type CodeforcesAuthor = {
  contestId: number;
  participantId: number;
  members: any;
  participantType: string;
  ghost: boolean;
  startTimeSeconds: EpochTimeStamp;
};

export type codeForcesUserSubmission = {
  id: number;
  contestId: number;
  creationTimeSeconds: EpochTimeStamp;
  relativeTimeSeconds: EpochTimeStamp;
  problem: CodeForcesProblem;
  author: CodeforcesAuthor;
  programmingLanguage: string;
  verdict: string;
  testset: string;
  passedTestCount: number;
  timeConsumedMillis: number;
  memoryConsumedBytes: number;
};

// {
//     "id": 157297949,
//     "contestId": 1677,
//     "creationTimeSeconds": 1652613624,
//     "relativeTimeSeconds": 2147483647,
//     "problem": {
//       "contestId": 1677,
//       "index": "A",
//       "name": "Tokitsukaze and Strange Inequality",
//       "type": "PROGRAMMING",
//       "points": 500,
//       "rating": 1600,
//       "tags": [
//         "brute force",
//         "data structures",
//         "dp"
//       ]
//     },
//     "author": {
//       "contestId": 1677,
//       "participantId": 133161991,
//       "members": [
//         {
//           "handle": "Fefer_Ivan"
//         }
//       ],
//       "participantType": "PRACTICE",
//       "ghost": false,
//       "startTimeSeconds": 1652020500
//     },
//     "programmingLanguage": "C++17 (GCC 7-32)",
//     "verdict": "TIME_LIMIT_EXCEEDED",
//     "testset": "TESTS",
//     "passedTestCount": 0,
//     "timeConsumedMillis": 1500,
//     "memoryConsumedBytes": 202240000
//   },

// {
//     "contestId": 1,
//     "contestName": "Codeforces Beta Round 1",
//     "handle": "Fefer_Ivan",
//     "rank": 30,
//     "ratingUpdateTimeSeconds": 1266588000,
//     "oldRating": 0,
//     "newRating": 1502
//   },

export type codeForcesUserRating = {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: EpochTimeStamp;
  oldRating: number;
  newRating: number;
};

type CFFormatedTopicStats = {
  [key: string]: number;
};

type CFFormatedQuestionStats = {
  rating: number;
  solvedCount: number;
  total: number;
};
type CFFormatedDailySubmissionActivity = {
  [key: string]: number;
};

export type CFFormatedData = {
  codeforcesContestStats: {
    contestsAttended: number;
    bestRank: number;
    maxRating: number;
    currentRating: number;
    currentTitle: string;
  };
  codeforcesContestsHistory: codeForcesUserRating[];
  topicStats: CFFormatedTopicStats;
  codeForcesQuestionStats: CFFormatedQuestionStats[];
  dailySubmissionActivity: CFFormatedDailySubmissionActivity;
  streakStats: { maxStreak: number; totalActiveDays: number };
};
