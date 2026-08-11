"use client";

import React, { useMemo } from "react";
import { USER_COLORS } from "./comparison/constants";
import { assignFriendColors } from "./comparison/utils";
import { Column, Props } from "./comparison/types";
import { Legend } from "./comparison/ui";
import { TodaySolvedCard } from "./comparison/today-solved";
import { SolvedQuestionsSection } from "./comparison/sections/solved-questions";
import { RatingSection } from "./comparison/sections/rating";
import { RatingTimelineSection } from "./comparison/sections/rating-timeline";

export default function WorkspaceComparisonCharts({
  ownerUserId,
  ownerName,
  ownerData,
  members,
}: Props) {
  const columns: Column[] = useMemo(() => {
    const friendColorMap = assignFriendColors(members.map((m) => m.userId));
    const cols: Column[] = [
      {
        userId: ownerUserId,
        name: ownerName || "You",
        color: USER_COLORS[0],
        isOwner: true,
        data: ownerData,
      },
      ...members.map((m) => ({
        userId: m.userId,
        name: m.name || m.userId,
        color: friendColorMap[m.userId],
        isOwner: false,
        data: m.data,
      })),
    ];
    return cols;
  }, [ownerUserId, ownerName, ownerData, members]);

  const hasAnyData = columns.some((c) => c.data !== null);

  if (!hasAnyData) {
    return (
      <div className="text-center py-16 text-sm text-zinc-500 dark:text-zinc-400">
        No platform data available yet. Connect LeetCode or Codeforces to see
        charts.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Legend columns={columns} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ============ SOLVED QUESTIONS + TODAY SOLVED (2/3) ============ */}
        <div className="lg:col-span-2">
          <SolvedQuestionsSection columns={columns} />
          <TodaySolvedCard columns={columns} />
        </div>
        {/* ============ RATING (1/3) ============ */}
        <RatingSection columns={columns} />
      </div>

      {/* ============ RATING TIMELINE — full width, below both ============ */}
      <RatingTimelineSection columns={columns} />
    </div>
  );
}
