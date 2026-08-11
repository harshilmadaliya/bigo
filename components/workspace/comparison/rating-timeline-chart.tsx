"use client";

import React, { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { AXIS_STYLE } from "./constants";
import { Column } from "./types";

function formatDate(t: number) {
  return new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type TooltipRow = { t?: number; contest?: string };

type TooltipPayloadItem = {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string | null;
  stroke?: string;
  payload?: TooltipRow;
};

// Dedicated tooltip for the true-time x-axis: header is the contest date +
// name, then each member with their rating (null values are skipped).
function TimelineTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-3 py-2 shadow-xl text-xs">
      {row?.t != null && (
        <div className="font-semibold text-zinc-700 dark:text-zinc-200">
          {formatDate(row.t)}
        </div>
      )}
      {row?.contest && (
        <div className="text-zinc-400 dark:text-zinc-500 mb-1">
          {row.contest}
        </div>
      )}
      {payload.map((p, i) =>
        p.value == null ? null : (
          <div
            key={i}
            className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: p.stroke ?? "#a1a1aa" }}
            />
            <span>{String(p.name)}:</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {p.value}
            </span>
          </div>
        ),
      )}
    </div>
  );
}

export const RatingTimelineChart = React.memo(function RatingTimelineChart({
  data,
  columns,
}: {
  data: Record<string, any>[];
  columns: Column[];
}) {
  const [hoveredLineUserId, setHoveredLineUserId] = useState<string | null>(
    null,
  );

  if (data.length === 0) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-zinc-400">
        No contest history yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart
        data={data}
        margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#27272a"
          vertical={false}
        />
        <XAxis
          dataKey="t"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickFormatter={formatDate}
          tick={AXIS_STYLE}
          axisLine={{ stroke: "#27272a" }}
          tickLine={false}
          minTickGap={48}
          padding={{ left: 12, right: 12 }}
        />
        <YAxis
          tick={AXIS_STYLE}
          axisLine={false}
          tickLine={false}
          domain={["auto", "auto"]}
        />
        <Tooltip
          content={<TimelineTooltip />}
          cursor={{ stroke: "#52525b", strokeDasharray: "4 4" }}
        />
        {columns.map((c) => {
          const active = hoveredLineUserId === c.userId;
          return (
            <Line
              key={c.userId}
              type="monotone"
              dataKey={c.userId}
              name={c.name}
              stroke={c.color}
              strokeWidth={active ? 4 : 2.5}
              strokeLinecap="round"
              dot={{ r: active ? 4 : 3, fill: c.color, strokeWidth: 0 }}
              activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2 }}
              connectNulls
              animationDuration={600}
              onMouseEnter={() => setHoveredLineUserId(c.userId)}
              onMouseLeave={() => setHoveredLineUserId(null)}
              style={{ transition: "stroke-width 200ms ease" }}
            />
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
});
