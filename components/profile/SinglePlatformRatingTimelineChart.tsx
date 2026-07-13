"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import type { LeetCodeSlice, CodeforcesSlice } from "./PlatformSection";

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

function formatDate(t: number) {
  return new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function paddedDomain(values: number[]): [number, number] {
  if (values.length === 0) return [0, 100];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = Math.max((hi - lo) * 0.25, 10);
  return [Math.round(lo - pad), Math.round(hi + pad)];
}

interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: TimelineRow;
  color: string;
  hoveredIndex: number | null;
  onHover: (i: number | null) => void;
}

function RatingDot({
  cx,
  cy,
  index,
  payload,
  color,
  hoveredIndex,
  onHover,
}: DotProps) {
  if (cx == null || cy == null || payload == null) return null;
  if (payload.rating == null) return null;

  const active = hoveredIndex === index;

  return (
    <circle
      cx={cx}
      cy={cy}
      fill={color}
      stroke="var(--panel)"
      strokeWidth={2}
      onMouseEnter={() => onHover(index ?? null)}
      onMouseLeave={() => onHover(null)}
      className="cursor-pointer"
      style={{
        r: active ? 7 : 4,
        transition:
          "r 280ms cubic-bezier(0.22,1,0.36,1), opacity 280ms cubic-bezier(0.22,1,0.36,1)",
      }}
    />
  );
}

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

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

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

  const domain = useMemo(
    () => paddedDomain(chartData.map((d) => d.rating)),
    [chartData],
  );

  if (chartData.length === 0) {
    return (
      <div
        className="flex h-[200px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-mono text-[13px] text-[var(--text-faint)]"
        style={{ height }}
      >
        No contest history yet.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5"
    >
      <h3 className="mb-1 text-[15px] font-semibold text-[var(--text)]">
        Contest rating{" "} 
        <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
          — {isLC ? "LeetCode" : "Codeforces"} timeline
        </span>
      </h3>

      <div style={{ height }} className="relative -ml-2 mt-3 outline-none">
        <ResponsiveContainer width="100%" height="100%" className="outline-none">
          <ComposedChart
            className="outline-none"
            data={chartData}
            margin={{ top: 8, right: 16, bottom: 4, left: 0 }}
            onMouseMove={(state) => {
              if (
                state &&
                typeof state.activeTooltipIndex === "number" &&
                state.isTooltipActive
              ) {
                setHoveredIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <CartesianGrid
              className="outline-none"
              strokeDasharray="3 3"
              stroke="var(--border-soft)"
            />

            <XAxis
              dataKey="t"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={formatDate}
              tick={{
                fontSize: 10,
                fill: "var(--text-faint)",
                fontFamily: "var(--font-jetbrains-mono)",
              }}
            />
            
            <YAxis
              domain={[domain[0] , domain[1]]}
              tick={{
                fontSize: 10,
                //fill: accentColor,
                fontFamily: "var(--font-jetbrains-mono)",
              }}
              width={50}
              tickCount={5}
              yAxisId="left"
              //tick={{ fontSize: 10, fill: LC_COLOR, fontFamily: "var(--font-jetbrains-mono)" }}
            />

            <Tooltip
              content={<RatingTooltip />}
              cursor={{
                stroke: "var(--text-faint)",
                strokeDasharray: "3 3",
              }}
              wrapperStyle={{ outline: "none" }}
            />

            <Line
              yAxisId="left"
              dataKey="rating"
              stroke={accentColor}
              strokeWidth={2}
              strokeDasharray={isLC ? "none" : "5 4"}
              strokeOpacity={0.25 }
              connectNulls={false}
              isAnimationActive
              animationDuration={700}
              animationEasing="ease-out"
              dot={(props) => (
                <RatingDot
                  {...props}
                  color={accentColor}
                  hoveredIndex={hoveredIndex}
                  onHover={setHoveredIndex}
                />
              )}
              activeDot={false}
              style={{
                transition: "stroke-width 220ms ease, stroke-opacity 220ms ease",
              }}
              // margin={{
              //   top: 20,
              //   right: 20,
              //   left: 30,   // Increase this
              //   bottom: 20,
              // }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-center gap-4 text-[12px]">
        <div
          className="flex cursor-pointer items-center gap-1.5 font-mono"
          style={{ color: accentColor }}
        >
          <span
            className="inline-block h-0.5 w-3.5"
            style={{
              background: isLC ? accentColor : "none",
              borderTop: isLC ? "none" : `2px dashed ${accentColor}`,
            }}
          />
          {isLC ? "LeetCode" : "Codeforces"}
        </div>
      </div>
    </motion.div>
  );
}
