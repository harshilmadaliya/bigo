import {
  WorkspaceMemberInfo,
  WorkspacePlatformData,
} from "@/types/WorkspaceTypes";

export type Props = {
  ownerUserId: string;
  ownerName?: string | null;
  ownerData: WorkspacePlatformData | null;
  members: (WorkspaceMemberInfo & { data: WorkspacePlatformData | null })[];
};

export type Column = {
  userId: string;
  name: string;
  color: string;
  isOwner: boolean;
  data: WorkspacePlatformData | null;
};

export type RatingBarDatum = {
  name: string;
  rating: number;
  fill: string;
  userId: string;
  __hoverKey: string;
  delta: number | null;
};

export type Period = "today" | "week" | "month";

export type SolvedTab = "total" | "leetcode" | "codeforces";

export type PlatformTab = "leetcode" | "codeforces";

export type PeriodTotal = {
  userId: string;
  name: string;
  color: string;
  total: number;
};

export type MemberPeriodDetail = {
  userId: string;
  name: string;
  color: string;
  total: number;
  leetcode: number;
  codeforces: number;
};
