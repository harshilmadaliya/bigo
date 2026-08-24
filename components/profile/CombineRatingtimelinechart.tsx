"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { UserData } from "@/lib/profile/types";
import {
  RatingTimelineChart,
  formatDate,
} from "@/components/rating-timeline/RatingTimelineChart";
import type { TimelineDataRow } from "@/components/rating-timeline/useTimelineZoom";

interface RatingTimelineChartProps {
  data: UserData;
  /** Optional height override for the plotting area (px). Defaults to 300. */
  height?: number;
}

// ---- Row shape fed to Recharts -----------------------------------------
// Every real contest — from either platform — becomes its own row on a
// shared, true-timestamp x-axis. A row only ever has ONE of
// lcRating / cfRating populated; the other stays undefined. That's what
// lets Recharts' own nearest-point tooltip work correctly without ever
// pairing up two contests that didn't actually happen on the same day.
interface TimelineRow {
  t: number;
  lcRating?: number;
  lcTitle?: string;
  lcRank?: number;
  cfRating?: number;
  cfTitle?: string;
  cfRank?: number;
}

const LC_COLOR = "var(--lc, #D85A30)";
const CF_COLOR = "var(--cf, #378ADD)";

// ---- Tooltip ---------------------------------------------------------
// Only ever describes the single contest actually at that timestamp —
// never invents a "Codeforces value" for a day that was purely a
// LeetCode contest, or vice versa.
function RatingTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: TimelineRow }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  const isLc = row.lcRating != null;
  const color = isLc ? LC_COLOR : CF_COLOR;
  const title = isLc ? row.lcTitle : row.cfTitle;
  const rating = isLc ? row.lcRating : row.cfRating;
  const rank = isLc ? row.lcRank : row.cfRank;

  return (
    <div className="max-w-[220px] rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 py-2 font-mono text-[11.5px] shadow-lg">
      <div className="mb-1 text-[var(--text-faint)]">{formatDate(row.t)}</div>
      <div className="mb-1 font-medium text-[var(--text)]">{title}</div>
      <div style={{ color }}>
        Rating: <span className="font-bold">{rating}</span>
      </div>
      {rank != null && (
        <div className="text-[var(--text-faint)]">
          Rank: {rank.toLocaleString()}
        </div>
      )}
    </div>
  );
}

// ---- Legend ------------------------------------------------------------
function SeriesLegend({
  hovered,
  onHover,
  onLeave,
}: {
  hovered: "lc" | "cf" | null;
  onHover: (s: "lc" | "cf") => void;
  onLeave: () => void;
}) {
  const items: { key: "lc" | "cf"; label: string; color: string; dashed?: boolean }[] = [
    { key: "lc", label: "LeetCode", color: LC_COLOR },
    { key: "cf", label: "Codeforces", color: CF_COLOR, dashed: true },
  ];

  return (
    <div className="flex justify-center gap-4 text-[12px] mt-2">
      {items.map((item) => {
        const active = hovered === null || hovered === item.key;
        return (
          <div
            key={item.key}
            onMouseEnter={() => onHover(item.key)}
            onMouseLeave={onLeave}
            className={`flex cursor-pointer items-center gap-1.5 font-mono transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active ? "opacity-100" : "opacity-40"
            }`}
            style={{ color: item.color }}
          >
            <span
              className="inline-block h-0.5 w-3.5"
              style={{
                background: item.dashed ? "none" : item.color,
                borderTop: item.dashed ? `2px dashed ${item.color}` : "none",
              }}
            />
            {item.label}
          </div>
        );
      })}
    </div>
  );
}

export default function CombineRatingTimelineChart({
  data,
  height = 300,
}: RatingTimelineChartProps) {
  const { leetcode, codeforces } = data;

  const [hoveredSeries, setHoveredSeries] = useState<"lc" | "cf" | null>(null);

  const combinedData = useMemo<TimelineRow[]>(() => {
    const lcRows: TimelineRow[] = (leetcode?.leetcodeContestsHistory ?? [])
      .filter((c) => c.startTime > 0)
      .map((c) => ({
        t: c.startTime,
        lcRating: c.rating,
        lcTitle: c.title,
        lcRank: c.ranking,
      }));

    const cfRows: TimelineRow[] = (codeforces?.codeforcesContestsHistory ?? [])
      .filter((c) => c.ratingUpdateTimeSeconds > 0)
      .map((c) => ({
        t: c.ratingUpdateTimeSeconds * 1000,
        cfRating: c.newRating,
        cfTitle: c.contestName,
        cfRank: c.rank,
      }));

    return [...lcRows, ...cfRows].sort((a, b) => a.t - b.t);
  }, [leetcode?.leetcodeContestsHistory, codeforces?.codeforcesContestsHistory]);

  const hasLc = combinedData.some((d) => d.lcRating != null);
  const hasCf = combinedData.some((d) => d.cfRating != null);

  const series = useMemo(
    () => [
      ...(hasLc
        ? [
            {
              key: "lcRating",
              name: "LeetCode",
              color: LC_COLOR,
              yAxisId: "lc",
              dashed: false,
              connectNulls: false,
            },
          ]
        : []),
      ...(hasCf
        ? [
            {
              key: "cfRating",
              name: "Codeforces",
              color: CF_COLOR,
              yAxisId: "cf",
              dashed: true,
              connectNulls: false,
            },
          ]
        : []),
    ],
    [hasLc, hasCf],
  );

  const axes = useMemo(
    () => [
      ...(hasLc
        ? [
            {
              id: "lc" as const,
              orientation: "left" as const,
              width: 44,
              tickColor: LC_COLOR,
            },
          ]
        : []),
      ...(hasCf
        ? [
            {
              id: "cf" as const,
              orientation: "right" as const,
              width: 44,
              tickColor: CF_COLOR,
            },
          ]
        : []),
    ],
    [hasLc, hasCf],
  );

  const tooltip = useMemo(() => <RatingTooltip />, []);

  // Legend hover maps to the series key so the shared chart can dim the other
  // platform the same way line hovering does.
  const hoveredKey = hoveredSeries === "lc" ? "lcRating" : hoveredSeries === "cf" ? "cfRating" : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl p-5 outline-none pb-0"
    >
      <RatingTimelineChart
        data={combinedData as unknown as TimelineDataRow[]}
        series={series}
        axes={axes}
        variant="combinePlatformProfile"
        height={height}
        margin={{ top: 8, right: 16, bottom: 4, left: 0 }}
        tooltipContent={tooltip}
        hoveredKey={hoveredKey}
        onHoveredKeyChange={(key) =>
          setHoveredSeries(
            key === "lcRating" ? "lc" : key === "cfRating" ? "cf" : null,
          )
        }
        dimOnHover
      />

      <SeriesLegend
        hovered={hoveredSeries}
        onHover={setHoveredSeries}
        onLeave={() => setHoveredSeries(null)}
      />
    </motion.div>
  );
}