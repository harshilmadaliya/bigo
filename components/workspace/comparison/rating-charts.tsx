"use client";

import React, { useContext, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Rectangle,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { AXIS_STYLE, PROGRESS_DOWN, PROGRESS_UP } from "./constants";
import { RatingBarDatum } from "./types";
import {
  BarHoverContext,
  ChartTooltip,
  RatingListHoverContext,
} from "./ui";

// Row inside "Last Contest Progress": same layout as the old DetailRow, but
// hover-aware — hovering a row (a) dims the other rows and (b) drives the shared
// RatingListHoverContext so the Rating chart above highlights the delta sliver.
export const LastContestRow = React.memo(function LastContestRow({
  userId,
  color,
  name,
  children,
}: {
  userId: string;
  color: string;
  name: string;
  children: React.ReactNode;
}) {
  const { hovered, setHovered } = useContext(RatingListHoverContext);
  const dimmed = hovered != null && hovered !== userId;

  return (
    <div
      onMouseEnter={() => setHovered(userId)}
      onMouseLeave={() => setHovered(null)}
      className="items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs transition-all duration-200 cursor-pointer bg-zinc-50 dark:bg-zinc-800/50 hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm"
      style={{
        opacity: dimmed ? 0.35 : 1,
        transition: "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <span className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-100 shrink-0">
        <span
          className="w-2 h-2 rounded-full inline-block"
          style={{ background: color }}
        />
        {name}
      </span>
      <span className="flex pt-1 flex-wrap gap-x-3 gap-y-1 text-zinc-500 dark:text-zinc-400">
        {children}
      </span>
    </div>
  );
});

// Owns the hover state shared by the Rating bar chart and the "Last Contest
// Progress" list, so hovering a row only re-renders the chart shapes and list
// rows (context consumers), not the entire page.
export const RatingPanel = React.memo(function RatingPanel({
  ratingData,
  platformLabel,
  children,
}: {
  ratingData: RatingBarDatum[];
  platformLabel: string;
  children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const context = useMemo(() => ({ hovered, setHovered }), [hovered]);

  return (
    <RatingListHoverContext.Provider value={context}>
      <RatingBarChart data={ratingData} />
      <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-5 mb-1">
        Last Contest Progress
      </p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-3">
        Most recent {platformLabel} contest, per member — hover a row to
        highlight its rating change on the chart
      </p>
      <div className="flex flex-col gap-2">{children}</div>
    </RatingListHoverContext.Provider>
  );
});

// Bar shape for the Rating chart. Keeps the interactive hover behavior of
// InteractiveRect, and additionally renders the rating-change (delta) sliver at
// the top of a member's bar when that member is hovered in the "Last Contest
// Progress" list below. The rest of that bar dims so the sliver pops; other
// members' bars dim too.
const RatingBarRect = React.memo(function RatingBarRect(props: any) {
  const { x, y, width, height, fill, radius, isActive, payload } = props;

  const hovered = useContext(BarHoverContext);
  const { hovered: listHovered } = useContext(RatingListHoverContext);

  const key = payload?.__hoverKey ?? payload?.userId;
  const dimmed =
    (hovered != null && hovered !== key) ||
    (listHovered != null && listHovered !== key);
  const focused = listHovered != null && listHovered === key;

  if (width == null || height == null || width <= 0 || height <= 0) return null;

  const delta = payload?.delta;
  const rating = payload?.rating;
  const showSliver = focused && delta != null && rating > 0;

  let sliver = null;
  if (showSliver) {
    const sliverH = Math.max(
      1,
      Math.min(height, (height * Math.abs(delta)) / rating),
    );
    sliver =
      delta > 0 ? (
        <rect
          x={x}
          y={y}
          width={width}
          height={sliverH}
          rx={3}
          fill={PROGRESS_UP}
          style={{
            transition:
              "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), filter 280ms cubic-bezier(0.22, 1, 0.36, 1)",
            filter: "brightness(1.1)",
          }}
        />
      ) : (
        <rect
          x={x}
          y={y - sliverH}
          width={width}
          height={sliverH}
          rx={3}
          fill="none"
          stroke={PROGRESS_DOWN}
          strokeWidth={1.5}
          style={{
            transition:
              "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), filter 280ms cubic-bezier(0.22, 1, 0.36, 1)",
            filter: "brightness(1.1)",
          }}
        />
      );
  }

  const scaleX = isActive ? 1.025 : 1;
  const scaleY = isActive ? 1.018 : 1;

  return (
    <g
      style={{
        transformBox: "fill-box",
        transformOrigin: "50% 100%",
        transform: `scale(${scaleX}, ${scaleY})`,
        transition:
          "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: dimmed ? 0.35 : 1,
        cursor: "pointer",
      }}
    >
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={height}
        radius={radius}
        fill={fill}
        style={{
          opacity: focused ? 0.35 : 1,
          transition: "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      {sliver}
    </g>
  );
});

const RatingBarChart = React.memo(function RatingBarChart({
  data,
}: {
  data: RatingBarDatum[];
}) {
  const [hover, setHover] = useState<string | null>(null);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarHoverContext.Provider value={hover}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
          barCategoryGap="30%"
        >
          <CartesianGrid
            strokeDasharray="5 5 5 5"
            stroke="#27272a"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={AXIS_STYLE}
            axisLine={{ stroke: "#27272a" }}
            tickLine={false}
          />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <Tooltip
            content={<ChartTooltip onHoverKeyChange={setHover} />}
            cursor={false}
            shared={false}
          />
          <Bar
            dataKey="rating"
            name="Rating"
            radius={[6, 6, 0, 0]}
            maxBarSize={44}
            activeBar={true}
            isAnimationActive={false}
            shape={(props: any) => <RatingBarRect {...props} />}
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </Bar>
        </BarChart>
      </BarHoverContext.Provider>
    </ResponsiveContainer>
  );
});
