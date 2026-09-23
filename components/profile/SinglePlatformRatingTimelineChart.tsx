"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { LeetCodeSlice, CodeforcesSlice } from "./PlatformSection";
import {
  RatingTimelineChart,
  formatDate,
} from "@/components/rating-timeline/RatingTimelineChart";
import type { TimelineDataRow } from "@/components/rating-timeline/useTimelineZoom";

interface SinglePlatformRatingTimelineChartProps {
  platform: "leetcode" | "codeforces";
  data: LeetCodeSlice | CodeforcesSlice;
  height?: number;
}

interface TimelineRow {
  t: number;
  rating: number;
  title?: string;
  rank?: number;
}

const LC_COLOR = "var(--lc, #D85A30)";
const CF_COLOR = "var(--cf, #378ADD)";

function RatingTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: TimelineRow }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;

  return (
    <div className="max-w-[220px] rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 py-2 font-mono text-[11.5px] shadow-lg">
      <div className="mb-1 text-[var(--text-faint)]">{formatDate(row.t)}</div>
      {row.title && (
        <div className="mb-1 font-medium text-[var(--text)]">{row.title}</div>
      )}
      <div style={{ color: "var(--text)" }}>
        Rating: <span className="font-bold">{row.rating}</span>
      </div>
      {row.rank != null && (
        <div className="text-[var(--text-faint)]">
          Rank: {row.rank.toLocaleString()}
        </div>
      )}
    </div>
  );
}

export default function SinglePlatformRatingTimelineChart({
  platform,
  data,
  height = 200,
}: SinglePlatformRatingTimelineChartProps) {
  const isLC = platform === "leetcode";
  const accentColor = isLC ? LC_COLOR : CF_COLOR;

  const chartData = useMemo<TimelineRow[]>(() => {
    if (isLC) {
      const lc = data as LeetCodeSlice;
      return (lc.leetcodeContestsHistory ?? [])
        .filter((c) => c.startTime > 0)
        .map((c) => ({
          t: c.startTime,
          rating: Math.round(c.rating),
          title: c.title,
          rank: c.ranking,
        }));
    }
    const cf = data as CodeforcesSlice;
    return (cf?.codeforcesContestsHistory ?? [])
      .filter((c) => c.ratingUpdateTimeSeconds > 0)
      .map((c) => ({
        t: c.ratingUpdateTimeSeconds * 1000,
        rating: c.newRating,
        title: c.contestName,
        rank: c.rank,
      }));
  }, [data, isLC]);

  const series = useMemo(
    () => [
      {
        key: "rating",
        name: isLC ? "LeetCode" : "Codeforces",
        color: accentColor,
        yAxisId: "main",
        dashed: !isLC,
        connectNulls: false,
      },
    ],
    [isLC, accentColor],
  );

  const axes = useMemo(
    () => [{ id: "main" as const, orientation: "left" as const, width: 50, tickCount: 5 }],
    [],
  );

  const tooltip = useMemo(() => <RatingTooltip />, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[var(--border)] p-5"
      style={{
        //backgroundColor: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: "14px",
        padding: "20px 22px",
        boxShadow: "none",
        transition:
          "border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--border-soft, var(--border))";
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.boxShadow = "var(--shadow-lg)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <h3 className="mb-1 text-[15px] font-semibold text-[var(--text)]">
        Contest rating{" "}
        <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
          — {isLC ? "LeetCode" : "Codeforces"} timeline
        </span>
      </h3>

      <RatingTimelineChart
        data={chartData as unknown as TimelineDataRow[]}
        series={series}
        axes={axes}
        variant="singlePlatformProfile"
        height={height}
        margin={{ top: 8, right: 16, bottom: 4, left: 0 }}
        tooltipContent={tooltip}
      />
    </motion.div>
  );
}