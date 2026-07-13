"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { UserData } from "@/lib/profile/types";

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

function formatDate(t: number) {
  return new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Padded [min, max] domain for an axis, so the line never touches the
// very top/bottom edge of the plot.
function paddedDomain(values: number[]): [number, number] {
  if (values.length === 0) return [0, 100];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = Math.max((hi - lo) * 0.25, 10);
  return [Math.round(lo - pad), Math.round(hi + pad)];
}

// ---- Custom dot ----------------------------------------------------------
// Always mounted (never conditionally rendered), so the hover state is a
// plain style change the browser can transition smoothly in both
// directions — no Recharts activeDot mount/unmount snap.
interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: TimelineRow;
  valueKey: "lcRating" | "cfRating";
  color: string;
  hoveredIndex: number | null;
  onHover: (i: number | null) => void;
}

function RatingDot({
  cx,
  cy,
  index,
  payload,
  valueKey,
  color,
  hoveredIndex,
  onHover,
}: DotProps) {
  if (cx == null || cy == null || payload == null) return null;
  const value = payload[valueKey];
  if (value == null) return null;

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
    <div className="flex justify-center gap-4 text-[12px]">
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

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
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

  const lcDomain = useMemo(
    () =>
      paddedDomain(
        combinedData.filter((d) => d.lcRating != null).map((d) => d.lcRating as number),
      ),
    [combinedData],
  );
  const cfDomain = useMemo(
    () =>
      paddedDomain(
        combinedData.filter((d) => d.cfRating != null).map((d) => d.cfRating as number),
      ),
    [combinedData],
  );

  const hasLc = combinedData.some((d) => d.lcRating != null);
  const hasCf = combinedData.some((d) => d.cfRating != null);

  if (combinedData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-mono text-[13px] text-[var(--text-faint)]">
        No contest history yet.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl p-5 outline-none"
    >
      {/* <h3 className="mb-1 text-[15px] font-semibold text-[var(--text)]">
        Contest rating{" "}
        <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
          — both platforms, real dates, independent scales
        </span>
      </h3> */}

      <div style={{ height }} className="relative -ml-2 mt-3 outline-none">
        <ResponsiveContainer width="100%" height="100%" className={'outline-none'}>
          <ComposedChart
            className="outline-none"
            data={combinedData}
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
            <CartesianGrid className="outline-none" strokeDasharray="3 3" stroke="var(--border-soft)" />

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

            {hasLc && (
              <YAxis
                yAxisId="lc"
                orientation="left"
                domain={lcDomain}
                tick={{ fontSize: 10, fill: LC_COLOR, fontFamily: "var(--font-jetbrains-mono)" }}
                width={44}
              />

            )}

            {hasCf && (
              <YAxis
                yAxisId="cf"
                orientation="right"
                domain={cfDomain}
                tick={{ fontSize: 10, fill: CF_COLOR, fontFamily: "var(--font-jetbrains-mono)" }}
                width={44}
              />
            )}

            <Tooltip
              content={<RatingTooltip />}
              cursor={{ stroke: "var(--text-faint)", strokeDasharray: "3 3" }}
              wrapperStyle={{ outline: 'none' }}
            />

            {hasLc && (
              <Line
                yAxisId="lc"
                dataKey="lcRating"
                stroke={LC_COLOR}
                strokeWidth={hoveredSeries === "cf" ? 1.5 : 2}
                strokeOpacity={hoveredSeries === "cf" ? 0.25 : 1}
                connectNulls={false}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
                dot={(props) => (
                  <RatingDot
                    {...props}
                    valueKey="lcRating"
                    color={LC_COLOR}
                    hoveredIndex={hoveredIndex}
                    onHover={setHoveredIndex}
                  />
                )}
                activeDot={false}
                style={{ transition: "stroke-width 220ms ease, stroke-opacity 220ms ease" }}
              />
            )}

            {hasCf && (
              <Line
                yAxisId="cf"
                dataKey="cfRating"
                stroke={CF_COLOR}
                strokeWidth={hoveredSeries === "lc" ? 1.5 : 2}
                strokeOpacity={hoveredSeries === "lc" ? 0.25 : 1}
                strokeDasharray="5 4"
                connectNulls={false}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
                dot={(props) => (
                  <RatingDot
                    {...props}
                    valueKey="cfRating"
                    color={CF_COLOR}
                    hoveredIndex={hoveredIndex}
                    onHover={setHoveredIndex}
                  />
                )}
                activeDot={false}
                style={{ transition: "stroke-width 220ms ease, stroke-opacity 220ms ease" }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <SeriesLegend
        hovered={hoveredSeries}
        onHover={setHoveredSeries}
        onLeave={() => setHoveredSeries(null)}
      />
    </motion.div>
  );
}