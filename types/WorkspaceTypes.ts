import { LeetCodeFromatedData } from "./LeetCodeDataTypes";
import { CFFormatedData } from "./CodeForcesDataTypes";

export type WorkspaceMemberInfo = {
  email: string;
  userId: string;
  name: string | null;
  image: string | null;
  joinedAt: Date | null;
};

export type WorkspacePlatformData = {
  leetcode: LeetCodeFromatedData | null;
  codeforces: CFFormatedData | null;
};

export type WorkspaceRoom = {
  id: number;
  ownerEmail: string;
  createdAt: string | null;
};

export type EligibleFriend = {
  email: string;
  userId: string;
  name: string | null;
  image: string | null;
};
