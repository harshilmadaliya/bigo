"use client";

import React, { useMemo, useState } from "react";
import {
  buildCfLastContest,
  buildCfRatingData,
  buildLcLastContest,
  buildLcRatingData,
} from "../utils";
import { Column, PlatformTab } from "../types";
import { Card, RatingDelta, TabGroup } from "../ui";
import { LastContestRow, RatingPanel } from "../rating-charts";

// "Rating" card: LeetCode / Codeforces tab, current rating bar chart + the
// last-contest progress list. Owns its tab state and derived rating datasets.
export const RatingSection = React.memo(function RatingSection({
  columns,
}: {
  columns: Column[];
}) {
  const [ratingBarTab, setRatingBarTab] = useState<PlatformTab>("leetcode");

  const lcLastContest = useMemo(() => buildLcLastContest(columns), [columns]);
  const cfLastContest = useMemo(() => buildCfLastContest(columns), [columns]);
  const lcRatingData = useMemo(
    () => buildLcRatingData(columns, lcLastContest),
    [columns, lcLastContest],
  );
  const cfRatingData = useMemo(
    () => buildCfRatingData(columns, cfLastContest),
    [columns, cfLastContest],
  );

  return (
    <Card
      title="Rating"
      action={
        <TabGroup
          value={ratingBarTab}
          onChange={setRatingBarTab}
          tabs={[
            { key: "leetcode", label: "LeetCode" },
            { key: "codeforces", label: "Codeforces" },
          ]}
        />
      }
      subtitle="Current contest rating"
    >
      <RatingPanel
        ratingData={
          ratingBarTab === "leetcode" ? lcRatingData : cfRatingData
        }
        platformLabel={
          ratingBarTab === "leetcode" ? "LeetCode" : "Codeforces"
        }
      >
        {ratingBarTab === "leetcode"
          ? lcLastContest.map((c) => (
              <LastContestRow
                key={c.userId}
                userId={c.userId}
                color={c.color}
                name={c.name}
              >
                {c.last ? (
                  <>
                    <span
                      className="truncate max-w-[120px]"
                      title={c.last.title}
                    >
                      {c.last.title}
                    </span>
                    <span>
                      Rank{" "}
                      <b className="text-zinc-800 dark:text-zinc-100">
                        #{c.last.ranking.toLocaleString()}
                      </b>
                    </span>
                    <span>
                      <b className="text-zinc-800 dark:text-zinc-100">
                        {c.last.problemsSolved}/{c.last.totalProblems}
                      </b>{" "}
                      solved
                    </span>
                    <div className="ml-auto">
                      <RatingDelta delta={c.delta} />
                    </div>
                  </>
                ) : (
                  <span>No contests yet</span>
                )}
              </LastContestRow>
            ))
          : cfLastContest.map((c) => (
              <LastContestRow
                key={c.userId}
                userId={c.userId}
                color={c.color}
                name={c.name}
              >
                {c.last ? (
                  <>
                    <span
                      className="truncate max-w-[120px]"
                      title={c.last.contestName}
                    >
                      {c.last.contestName}
                    </span>
                    <span>
                      Rank{" "}
                      <b className="text-zinc-800 dark:text-zinc-100">
                        #{c.last.rank.toLocaleString()}
                      </b>
                    </span>
                    <span>
                      <b className="text-zinc-800 dark:text-zinc-100">
                        {c.last.oldRating}
                      </b>{" "}
                      →{" "}
                      <b className="text-zinc-800 dark:text-zinc-100">
                        {c.last.newRating}
                      </b>
                    </span>
                    <div className="ml-auto">
                      <RatingDelta delta={c.delta} />
                    </div>
                  </>
                ) : (
                  <span>No contests yet</span>
                )}
              </LastContestRow>
            ))}
      </RatingPanel>
    </Card>
  );
});
