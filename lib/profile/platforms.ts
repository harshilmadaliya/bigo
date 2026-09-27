export type Platform = "leetcode" | "codeforces";

export const PLATFORM_LABEL: Record<Platform, string> = {
  leetcode: "LeetCode",
  codeforces: "Codeforces",
};

export const PLATFORM_HANDLE_LABEL: Record<Platform, string> = {
  leetcode: "username",
  codeforces: "handle",
};
