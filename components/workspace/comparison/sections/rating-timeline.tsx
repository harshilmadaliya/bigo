"use client";

import React, { useMemo, useState } from "react";
import { buildTimeline } from "../utils";
import { Column, PlatformTab } from "../types";
import { Card, TabGroup } from "../ui";
import { RatingTimelineChart } from "../rating-timeline-chart";

// "Rating Timeline" card: full-width LeetCode / Codeforces contest history.
// Owns its tab state and the timeline datasets.
export const RatingTimelineSection = React.memo(function RatingTimelineSection({
  columns,
}: {
  columns: Column[];
}) {
  const [ratingTimelineTab, setRatingTimelineTab] =
    useState<PlatformTab>("leetcode");

  const lcTimeline = useMemo(
    () =>
      buildTimeline(columns, (d) =>
        (d.leetcode?.leetcodeContestsHistory || []).map((h) => ({
          time: h.startTime,
          key: String(h.startTime),
          rating: h.rating,
          title: h.title,
        })),
      ),
    [columns],
  );

  const cfTimeline = useMemo(
    () =>
      buildTimeline(columns, (d) =>
        (d.codeforces?.codeforcesContestsHistory || []).map((h) => ({
          time: h.ratingUpdateTimeSeconds * 1000,
          key: String(h.contestId),
          rating: h.newRating,
          title: h.contestName,
        })),
      ),
    [columns],
  );

  return (
    <Card
      title="Rating Timeline"
      action={
        <TabGroup
          value={ratingTimelineTab}
          onChange={setRatingTimelineTab}
          tabs={[
            { key: "leetcode", label: "LeetCode" },
            { key: "codeforces", label: "Codeforces" },
          ]}
        />
      }
      subtitle={`${ratingTimelineTab === "leetcode" ? "LeetCode" : "Codeforces"} contest history, all members`}
    >
      <RatingTimelineChart
        key={ratingTimelineTab}
        data={ratingTimelineTab === "leetcode" ? lcTimeline : cfTimeline}
        columns={columns}
      />
    </Card>
  );
});
