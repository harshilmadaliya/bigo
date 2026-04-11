// export type Contest = {
//   title: string;
//   startTime: EpochTimeStamp;
// };

// export type ContestParticipantion = {
//   attended: boolean;
//   rating: number;
//   ranking: number;
//   trendDirection: string;
//   problemsSolved: number;
//   totalProblems: number;
//   finishTimeInSeconds: number;
//   contest: Contest;
// };

// export type LeetcodeContest = {
//   contestAttend: number;
//   contestRating: number;
//   contestGlobalRanking: number;
//   totalParticipants: number;
//   contestTopPercentage: number;
//   contestBadges: string;
//   contestParticipantion: ContestParticipantion;
// };

// export type fundamentalOfLeetCodeSkills = {
//   tagName: string;
//   tagSlug: string;
//   problemsSolved: number;
// };

// export type LeetcodeSkills = {
//   fundamental: fundamentalOfLeetCodeSkills[];
// };

// const hello2 = {
//   data: {
//     matchedUser: {
//       username: "Nishchal112",
//       submitStats: {
//         acSubmissionNum: [
//           { difficulty: "All", count: 434 },
//           { difficulty: "Easy", count: 179 },
//           { difficulty: "Medium", count: 230 },
//           { difficulty: "Hard", count: 25 },
//         ],
//       },
//       tagProblemCounts: {
//         fundamental: [
//           { tagName: "Array", problemsSolved: 217 },
//           { tagName: "Matrix", problemsSolved: 25 },
//           { tagName: "String", problemsSolved: 66 },
//           { tagName: "Simulation", problemsSolved: 24 },
//           { tagName: "Enumeration", problemsSolved: 8 },
//           { tagName: "Sorting", problemsSolved: 53 },
//           { tagName: "Stack", problemsSolved: 24 },
//           { tagName: "Queue", problemsSolved: 6 },
//           { tagName: "Linked List", problemsSolved: 26 },
//           { tagName: "Two Pointers", problemsSolved: 48 },
//         ],
//         intermediate: [
//           { tagName: "Tree", problemsSolved: 43 },
//           { tagName: "Binary Tree", problemsSolved: 43 },
//           { tagName: "Hash Table", problemsSolved: 91 },
//           { tagName: "Ordered Set", problemsSolved: 3 },
//           { tagName: "Graph Theory", problemsSolved: 16 },
//           { tagName: "Greedy", problemsSolved: 34 },
//           { tagName: "Binary Search", problemsSolved: 40 },
//           { tagName: "Depth-First Search", problemsSolved: 51 },
//           { tagName: "Breadth-First Search", problemsSolved: 44 },
//           { tagName: "Recursion", problemsSolved: 16 },
//           { tagName: "Sliding Window", problemsSolved: 24 },
//           { tagName: "Bit Manipulation", problemsSolved: 20 },
//           { tagName: "Math", problemsSolved: 62 },
//           { tagName: "Design", problemsSolved: 8 },
//           { tagName: "Iterator", problemsSolved: 1 },
//           { tagName: "Database", problemsSolved: 41 },
//         ],
//         advanced: [
//           { tagName: "Data Stream", problemsSolved: 1 },
//           { tagName: "Game Theory", problemsSolved: 1 },
//           { tagName: "Backtracking", problemsSolved: 15 },
//           { tagName: "Quickselect", problemsSolved: 2 },
//           { tagName: "Dynamic Programming", problemsSolved: 42 },
//           { tagName: "Divide and Conquer", problemsSolved: 14 },
//           { tagName: "Trie", problemsSolved: 4 },
//           { tagName: "Union-Find", problemsSolved: 10 },
//           { tagName: "Segment Tree", problemsSolved: 2 },
//           { tagName: "Monotonic Stack", problemsSolved: 8 },
//           { tagName: "Monotonic Queue", problemsSolved: 3 },
//           { tagName: "Topological Sort", problemsSolved: 7 },
//           { tagName: "Shortest Path", problemsSolved: 4 },
//         ],
//       },
//       userCalendar: {
//         submissionCalendar:
//           '{"1767484800": 8, "1769212800": 4, "1769299200": 1, "1769558400": 4, "1771459200": 3, "1772409600": 15, "1772755200": 5, "1772928000": 6, "1774483200": 5, "1774569600": 1, "1775174400": 2, "1775260800": 10, "1775347200": 4, "1775433600": 1, "1775520000": 3, "1775692800": 21, "1745625600": 2, "1745712000": 3, "1748044800": 6, "1748476800": 6, "1748563200": 3, "1748649600": 9, "1748822400": 2, "1748908800": 11, "1748995200": 10, "1749081600": 4, "1749168000": 9, "1749254400": 4, "1749340800": 1, "1749427200": 6, "1749513600": 1, "1749600000": 1, "1749686400": 7, "1749772800": 9, "1749859200": 2, "1749945600": 16, "1750032000": 7, "1750118400": 1, "1750204800": 3, "1750377600": 1, "1750636800": 12, "1750723200": 1, "1750809600": 6, "1750896000": 9, "1750982400": 1, "1751068800": 5, "1751328000": 1, "1751414400": 2, "1751500800": 12, "1751587200": 2, "1751846400": 4, "1751932800": 6, "1752105600": 9, "1752192000": 1, "1752364800": 12, "1752624000": 9, "1752710400": 6, "1752796800": 2, "1752969600": 7, "1753056000": 1, "1753142400": 2, "1753747200": 2, "1754611200": 3, "1754697600": 12, "1754784000": 12, "1754956800": 5, "1755043200": 1, "1755129600": 1, "1755388800": 14, "1755475200": 5, "1755648000": 7, "1755734400": 8, "1755820800": 11, "1755993600": 10, "1756080000": 1, "1756166400": 4, "1756252800": 1, "1756339200": 1, "1756771200": 7, "1758931200": 5, "1760745600": 10, "1760832000": 16, "1761004800": 4, "1761177600": 2, "1761350400": 14, "1761436800": 4, "1761523200": 13, "1761609600": 25, "1761696000": 13, "1761782400": 10, "1761868800": 26, "1761955200": 13, "1762041600": 1, "1762128000": 14, "1762214400": 12, "1762300800": 4, "1762387200": 1, "1762473600": 1, "1762560000": 1, "1762646400": 2, "1762732800": 1, "1762905600": 4, "1762992000": 1, "1763078400": 1, "1763337600": 5, "1764806400": 2, "1764892800": 4, "1765152000": 5, "1765670400": 2, "1766102400": 4, "1766275200": 2, "1766448000": 4, "1766534400": 9, "1766620800": 8, "1766793600": 6, "1766880000": 8}',
//       },
//     },
//     userContestRanking: {
//       attendedContestsCount: 3,
//       rating: 1446.254,
//       globalRanking: 551163,
//       topPercentage: 64.08,
//     },
//     userContestRankingHistory: [
//       {
//         attended: true,
//         rating: 1467.144,
//         ranking: 15237,
//         problemsSolved: 1,
//         totalProblems: 4,
//         finishTimeInSeconds: 1749,
//         contest: { title: "Biweekly Contest 152", startTime: 1742049000 },
//       },
//       {
//         attended: true,
//         rating: 1451.708,
//         ranking: 11551,
//         problemsSolved: 1,
//         totalProblems: 4,
//         finishTimeInSeconds: 1534,
//         contest: { title: "Biweekly Contest 155", startTime: 1745677800 },
//       },
//       {
//         attended: true,
//         rating: 1446.254,
//         ranking: 10802,
//         problemsSolved: 1,
//         totalProblems: 4,
//         finishTimeInSeconds: 3637,
//         contest: { title: "Biweekly Contest 157", startTime: 1748097000 },
//       },
//     ],
//   },
// };
// type TopicStats = {
//   [key: string]: number;
// }

export type LCDailyActivity = {
  [key: string]: number;
};
export type LCTagStats = {
  [key: string]: number;
};

export type TagProblem = {
  tagName: string;
  problemsSolved: number;
};

export type ContestHistory = {
  attended: boolean;
  rating: number;
  ranking: number;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
  contest: {
    title: string;
    startTime: number;
  };
};

export type userContestRanking = {
  attendedContestsCount: number;
  rating: number;
  globalRanking: number;
  topPercentage: number;
};

export type acSubmissionNum = {
  difficulty: "All" | "Easy" | "Medium" | "Hard";
  count: number;
};

export type LeetCodeRawData = {
  matchedUser: {
    username: string;

    submitStats: {
      acSubmissionNum: acSubmissionNum[];
    };

    tagProblemCounts: {
      fundamental: TagProblem[];
      intermediate: TagProblem[];
      advanced: TagProblem[];
    };

    userCalendar: {
      submissionCalendar: string; // JSON string
    };
  };

  userContestRanking: userContestRanking;

  userContestRankingHistory: ContestHistory[];
};

type LCFormatedContestHistory = {
  title: string;
  startTime: EpochTimeStamp;
  ranking: number;
  rating: number;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
};
type LCFormatedTopicStats = {
  [key: string]: number;
};
type LCFormatedDailyActivity = {
  [key: string]: number;
};

export type LeetCodeFromatedData = {
  leetcodeContestStats: {
    contestAttend: number;
    contestRating: number;
    contestGlobalRanking: number;
    totalParticipants: number;
    contestTopPercentage: number;
  };
  leetcodeContestsHistory: LCFormatedContestHistory[];
  topicStats: LCFormatedTopicStats[];
  leetCodeQuestionStats: {
    total: number;
    easy: number;
    medium: number;
    hard: number;
  };
  dailySubmissionActivity: LCFormatedDailyActivity;
  streakStats: {
    maxStreak: number;
    totalActiveDays: number;
  };
};

// const leecodeFormatedData = {
//   leetcodeContestStats: {
//     contestAttend: 3,
//     contestRating: 1446,
//     contestGlobalRanking: 551163,
//     totalParticipants: 0,
//     contestTopPercentage: 64
//   },
//   leetcodeContestsHistory: [
//     {
//       title: 'Biweekly Contest 152',
//       startTime: 1742049000000,
//       ranking: 15237,
//       rating: 1467,
//       problemsSolved: 1,
//       totalProblems: 4,
//       finishTimeInSeconds: 1749
//     },
//     {
//       title: 'Biweekly Contest 155',
//       startTime: 1745677800000,
//       ranking: 11551,
//       rating: 1452,
//       problemsSolved: 1,
//       totalProblems: 4,
//       finishTimeInSeconds: 1534
//     },
//     {
//       title: 'Biweekly Contest 157',
//       startTime: 1748097000000,
//       ranking: 10802,
//       rating: 1446,
//       problemsSolved: 1,
//       totalProblems: 4,
//       finishTimeInSeconds: 3637
//     }
//   ],
//   topicStats: {
//     array: 217,
//     matrix: 25,
//     string: 66,
//     simulation: 24,
//     enumeration: 8,
//     sorting: 53,
//     stack: 24,
//     queue: 6,
//     linked_list: 26,
//     two_pointers: 48,
//     tree: 44,
//     binary_tree: 44,
//     hash_table: 91,
//     ordered_set: 3,
//     graph_theory: 16,
//     greedy: 34,
//     binary_search: 40,
//     'depth-first_search': 52,
//     'breadth-first_search': 44,
//     recursion: 16,
//     sliding_window: 24,
//     bit_manipulation: 20,
//     math: 62,
//     design: 8,
//     iterator: 1,
//     database: 41,
//     data_stream: 1,
//     game_theory: 1,
//     backtracking: 15,
//     quickselect: 2,
//     dynamic_programming: 42,
//     divide_and_conquer: 14,
//     trie: 4,
//     'union-find': 10,
//     segment_tree: 2,
//     monotonic_stack: 8,
//     monotonic_queue: 3,
//     topological_sort: 7,
//     shortest_path: 4
//   },
//   leetCodeQuestionStats: { total: 435, easy: 179, medium: 231, hard: 25 },
//   dailySubmissionActivity: {
//     '1745625600': 2,
//     '1745712000': 3,
//     '1748044800': 6,
//     '1748476800': 6,
//     '1748563200': 3,
//     '1748649600': 9,
//     '1748822400': 2,
//     '1748908800': 11,
//     '1748995200': 10,
//     '1749081600': 4,
//     '1749168000': 9,
//     '1749254400': 4,
//     '1749340800': 1,
//     '1749427200': 6,
//     '1749513600': 1,
//     '1749600000': 1,
//     '1749686400': 7,
//     '1749772800': 9,
//     '1749859200': 2,
//     '1749945600': 16,
//     '1750032000': 7,
//     '1750118400': 1,
//     '1750204800': 3,
//     '1750377600': 1,
//     '1750636800': 12,
//     '1750723200': 1,
//     '1750809600': 6,
//     '1750896000': 9,
//     '1750982400': 1,
//     '1751068800': 5,
//     '1751328000': 1,
//     '1751414400': 2,
//     '1751500800': 12,
//     '1751587200': 2,
//     '1751846400': 4,
//     '1751932800': 6,
//     '1752105600': 9,
//     '1752192000': 1,
//     '1752364800': 12,
//     '1752624000': 9,
//     '1752710400': 6,
//     '1752796800': 2,
//     '1752969600': 7,
//     '1753056000': 1,
//     '1753142400': 2,
//     '1753747200': 2,
//     '1754611200': 3,
//     '1754697600': 12,
//     '1754784000': 12,
//     '1754956800': 5,
//     '1755043200': 1,
//     '1755129600': 1,
//     '1755388800': 14,
//     '1755475200': 5,
//     '1755648000': 7,
//     '1755734400': 8,
//     '1755820800': 11,
//     '1755993600': 10,
//     '1756080000': 1,
//     '1756166400': 4,
//     '1756252800': 1,
//     '1756339200': 1,
//     '1756771200': 7,
//     '1758931200': 5,
//     '1760745600': 10,
//     '1760832000': 16,
//     '1761004800': 4,
//     '1761177600': 2,
//     '1761350400': 14,
//     '1761436800': 4,
//     '1761523200': 13,
//     '1761609600': 25,
//     '1761696000': 13,
//     '1761782400': 10,
//     '1761868800': 26,
//     '1761955200': 13,
//     '1762041600': 1,
//     '1762128000': 14,
//     '1762214400': 12,
//     '1762300800': 4,
//     '1762387200': 1,
//     '1762473600': 1,
//     '1762560000': 1,
//     '1762646400': 2,
//     '1762732800': 1,
//     '1762905600': 4,
//     '1762992000': 1,
//     '1763078400': 1,
//     '1763337600': 5,
//     '1764806400': 2,
//     '1764892800': 4,
//     '1765152000': 5,
//     '1765670400': 2,
//     '1766102400': 4,
//     '1766275200': 2,
//     '1766448000': 4,
//     '1766534400': 9,
//     '1766620800': 8,
//     '1766793600': 6,
//     '1766880000': 8,
//     '1767484800': 8,
//     '1769212800': 4,
//     '1769299200': 1,
//     '1769558400': 4,
//     '1771459200': 3,
//     '1772409600': 15,
//     '1772755200': 5,
//     '1772928000': 6,
//     '1774483200': 5,
//     '1774569600': 1,
//     '1775174400': 2,
//     '1775260800': 10,
//     '1775347200': 4,
//     '1775433600': 1,
//     '1775520000': 3,
//     '1775692800': 21,
//     '1775779200': 2
//   },
//   streakStats: { maxStreak: 17, totalActiveDays: 117 }
// }
