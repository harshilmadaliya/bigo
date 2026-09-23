"use client";

import React, { useMemo } from "react";
import { Column } from "./types";
import {
  RatingTimelineChart as BaseRatingTimelineChart,
  formatDate,
} from "@/components/rating-timeline/RatingTimelineChart";
import type { TimelineDataRow } from "@/components/rating-timeline/useTimelineZoom";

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
              style={{ background: p.stroke ?? "var(--chart-dot-fallback)" }}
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

// The workshop rating timeline chart — one line per workspace member, shared
// true-time x-axis, zoom/pan slider and Y rescale. The mechanics live in the
// shared rating-timeline module so every contest-rating chart across the app
// behaves identically.
export const RatingTimelineChart = React.memo(function RatingTimelineChart({
  data,
  columns,
}: {
  data: TimelineDataRow[];
  columns: Column[];
}) {
  const series = useMemo(
    () =>
      columns.map((c) => ({
        key: c.userId,
        name: c.name,
        color: c.color,
        yAxisId: "main",
        dashed: false,
        connectNulls: true,
      })),
    [columns],
  );

  const axes = useMemo(
    () => [{ id: "main", orientation: "left" as const }],
    [],
  );

  const tooltip = useMemo(() => <TimelineTooltip />, []);

  return (
    <BaseRatingTimelineChart
      data={data}
      series={series}
      axes={axes}
      variant="workspace"
      tooltipContent={tooltip}
    />
  );
});