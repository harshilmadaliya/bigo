"use client";

import React, { useMemo, useState } from "react";
import {
  buildCfBucketData,
  buildLcDifficultyData,
  buildPlatformSplitData,
} from "../utils";
import { Column, SolvedTab } from "../types";
import { Card, TabGroup } from "../ui";
import { GroupedDifficultyChart, SolvedTotalCharts } from "../solved-charts";

// "Solved Questions" card: Total / LeetCode / Codeforces tabs. Owns its tab
// state and computes all three chart datasets from the shared columns.
export const SolvedQuestionsSection = React.memo(function SolvedQuestionsSection({
  columns,
}: {
  columns: Column[];
}) {
  const [solvedTab, setSolvedTab] = useState<SolvedTab>("total");

  const platformSplitData = useMemo(
    () => buildPlatformSplitData(columns),
    [columns],
  );
  const lcDifficultyData = useMemo(() => buildLcDifficultyData(columns), [columns]);
  const cfBucketData = useMemo(() => buildCfBucketData(columns), [columns]);

  return (
    <Card
      title="Solved Questions"
      className="lg:col-span-2 w-full  text-[var(--text)]"
      action={
        <TabGroup
          value={solvedTab}
          onChange={setSolvedTab}
          tabs={[
            { key: "total", label: "Total Solved" },
            { key: "leetcode", label: "LeetCode" },
            { key: "codeforces", label: "Codeforces" },
          ]}
        />
      }
      subtitle={
        solvedTab === "total"
          ? ""
          : solvedTab === "leetcode"
            ? "Easy / Medium / Hard — grouped by difficulty"
            : "Solved by problem rating bucket — unrated included"
      }
    >
      {solvedTab === "total" && (
        <SolvedTotalCharts platformSplitData={platformSplitData} />
      )}

      {solvedTab === "leetcode" && (
        <GroupedDifficultyChart
          columns={columns}
          data={lcDifficultyData}
          dataKeyX="category"
        />
      )}

      {solvedTab === "codeforces" && (
        <GroupedDifficultyChart
          columns={columns}
          data={cfBucketData}
          dataKeyX="label"
          emptyMessage="No Codeforces submissions yet."
        />
      )}
    </Card>
  );
});
