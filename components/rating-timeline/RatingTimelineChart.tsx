"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTimelineZoom, TimelineDataRow } from "./useTimelineZoom";
import { ZoomSlider } from "./ZoomSlider";

export type TimelineSeries = {
  // Data key inside each row (`row[key]`).
  key: string;
  // Display name shown in tooltip rows.
  name: string;
  color: string;
  // Which Y axis this series plots against (see `axes`).
  yAxisId?: string;
  dashed?: boolean;
  connectNulls?: boolean;
};

export type TimelineYAxisConfig = {
  id: string;
  orientation?: "left" | "right";
  width?: number;
  tickCount?: number;
  // Optional per-axis tick color (e.g. LC/CF accents on the combined chart).
  tickColor?: string;
};

export type RatingTimelineVariant =
  | "workspace"
  | "singlePlatformProfile"
  | "combinePlatformProfile";

export function formatDate(t: number) {
  return new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Shared contest-rating timeline chart. Owns the zoom window (via
// useTimelineZoom), the zoom slider, a year filter (only years with actual
// contest activity are offered; picking one re-spans the slider to that
// year), the Reset-zoom header, per-series lines with hover highlighting,
// and variant-aware theming:
//   - "workspace": zinc palette, #27272a grid, #71717a 11px axis ticks
//   - "profile":   CSS-variable palette (--panel/--text-faint/--border),
//                  JetBrains Mono axis ticks
// The tooltip is page-specific (member rows vs single/combined rating) and is
// injected through `tooltipContent`.
export function RatingTimelineChart({
  data,
  series,
  axes,
  variant = "workspace",
  height = 320,
  yPad = 0.08,
  margin = { top: 10, right: 20, left: -10, bottom: 10 },
  tooltipContent,
  hoveredKey,
  onHoveredKeyChange,
  dimOnHover = false,
}: {
  data: TimelineDataRow[];
  series: TimelineSeries[];
  axes: TimelineYAxisConfig[];
  variant?: RatingTimelineVariant;
  height?: number;
  yPad?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  tooltipContent?: React.ReactElement;
  // Controlled hover state. When omitted the chart manages its own.
  hoveredKey?: string | null;
  onHoveredKeyChange?: (key: string | null) => void;
  // When true, hovering one series dims all the others (opacity 0.25).
  dimOnHover?: boolean;
}) {
  const zoomSeries = useMemo(
    () => series.map((s) => ({ key: s.key, yAxisId: s.yAxisId ?? "main" })),
    [series],
  );

  // Years the user was actually active in, newest first — derived straight
  // from the row timestamps so the picker never offers an empty year.
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const row of data) {
      const t = row.t;
      if (typeof t === "number" && Number.isFinite(t)) {
        years.add(new Date(t).getFullYear());
      }
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [data]);

  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  // Fall back to "All" if the picked year disappears after a data refresh.
  const effectiveYear =
    selectedYear != null && availableYears.includes(selectedYear)
      ? selectedYear
      : null;

  const filteredData = useMemo(() => {
    if (effectiveYear == null) return data;
    return data.filter(
      (row) =>
        typeof row.t === "number" &&
        new Date(row.t as number).getFullYear() === effectiveYear,
    );
  }, [data, effectiveYear]);

  const {
    view,
    isZoomed,
    isDragging,
    lastIndex,
    handleRangeChange,
    setIsDragging,
    reset,
    xDomain,
    yDomains,
  } = useTimelineZoom(filteredData, zoomSeries, yPad);

  // Re-span the slider whenever the year filter (or the dataset) changes so
  // the window always starts at the full extent of what's on screen.
  useEffect(() => {
    handleRangeChange({ startIndex: 0, endIndex: lastIndex });
  }, [effectiveYear, lastIndex, handleRangeChange]);

  const [internalHoveredKey, setInternalHoveredKey] = useState<string | null>(
    null,
  );
  const activeHoveredKey = hoveredKey ?? internalHoveredKey;
  const setHoveredKey = onHoveredKeyChange ?? setInternalHoveredKey;

  const isProfile =
    variant === "singlePlatformProfile" || variant === "combinePlatformProfile";

  const workspaceTick = useMemo(
    () => ({ fontSize: 11, fill: "var(--chart-axis)" }),
    [],
  );
  const profileTick = useMemo(
    () => ({
      fontSize: 10,
      fill: "var(--text-faint)",
      fontFamily: "var(--font-jetbrains-mono)",
    }),
    [],
  );

  if (data.length === 0) {
    if (isProfile) {
      return (
        <div
          className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-mono text-[13px] text-[var(--text-faint)]"
          style={{ height }}
        >
          No contest history yet.
        </div>
      );
    }
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-zinc-400">
        No contest history yet.
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 h-7 mb-2">
        {!isZoomed && (
          <span
            className={`text-[11px] ${
              isProfile
                ? "text-[var(--text-faint)] font-mono"
                : "text-zinc-400 dark:text-zinc-500"
            }`}
          >
            Drag the slider to zoom · scroll to pan
          </span>
        )}
        <div className="flex ml-auto gap-2">
          {isZoomed && (
            <button
              onClick={reset}
              className={`ml-auto flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer
    transition-all duration-150 ease-out
    shadow-[var(--shadow-sm)]
    active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
    ${
      isProfile
        ? "font-mono text-[var(--text)] bg-[var(--panel-2)] border border-[var(--border)] hover:bg-[var(--border-soft)] hover:border-[var(--timeline-accent)] hover:shadow-[var(--shadow-md)]"
        : "text-[var(--text-dim)] bg-[var(--panel-2)] border border-[var(--border)] hover:bg-[var(--surface-2)] hover:border-[var(--timeline-accent)] hover:shadow-[var(--shadow-md)]"
    }`}
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-3.5 h-3.5"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 4v6h6" />
                <path d="M3.5 3.5A6 6 0 1 1 1 8" />
              </svg>
              Reset zoom
            </button>
          )}
          {availableYears.length > 1 && (
            <div className="relative ml-auto">
              <select
                value={effectiveYear ?? "all"}
                onChange={(e) =>
                  setSelectedYear(
                    e.target.value === "all" ? null : Number(e.target.value),
                  )
                }
                aria-label="Filter contests by year"
                className={`appearance-none text-xs cursor-pointer outline-none
      transition-all duration-150 ease-out
      pl-2.5 pr-6 py-1 rounded-md
      shadow-[var(--shadow-sm)]
      active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
      ${
        isProfile
          ? `font-mono
             bg-[var(--panel-2)]
             border border-[var(--border)]
             text-[var(--text)]
             hover:border-[var(--timeline-accent)]
             hover:shadow-[var(--shadow-md)]
             focus:border-[var(--timeline-accent)]`
          : `font-semibold
             bg-[var(--panel-2)]
             border border-[var(--border)]
             text-[var(--text-dim)]
             hover:border-[var(--timeline-accent)]
             hover:shadow-[var(--shadow-md)]
             focus:border-[var(--timeline-accent)]`
      }`}
              >
                <option value="all">All</option>

                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <svg
                className={`pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 ${
                  isProfile
                    ? "text-[var(--text-faint)]"
                    : "text-[var(--text-muted)]"
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={filteredData} margin={margin}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isProfile ? "var(--border-soft)" : "var(--chart-grid)"}
            vertical={isProfile ? undefined : false}
          />
          <XAxis
            dataKey="t"
            type="number"
            domain={xDomain}
            allowDataOverflow
            tickFormatter={formatDate}
            tick={isProfile ? profileTick : workspaceTick}
            axisLine={{
              stroke: isProfile ? "var(--border)" : "var(--chart-grid)",
            }}
            tickLine={false}
            minTickGap={48}
            padding={{ left: 12, right: 12 }}
          />
          {axes.map((axis) => (
            <YAxis
              key={axis.id}
              yAxisId={axis.id}
              orientation={axis.orientation ?? "left"}
              domain={yDomains[axis.id] ?? ["auto", "auto"]}
              allowDataOverflow
              tick={
                isProfile
                  ? {
                      fontSize: 10,
                      fill: axis.tickColor ?? "var(--text-faint)",
                      fontFamily: "var(--font-jetbrains-mono)",
                    }
                  : workspaceTick
              }
              axisLine={false}
              tickLine={false}
              width={axis.width}
              tickCount={axis.tickCount}
            />
          ))}
          <Tooltip
            content={tooltipContent}
            cursor={{
              stroke: isProfile ? "var(--text-faint)" : "var(--chart-tick)",
              strokeDasharray: isProfile ? "3 3" : "4 4",
            }}
          />
          {series.map((s) => {
            const isActive = activeHoveredKey === s.key;
            const isDimmed =
              dimOnHover && activeHoveredKey != null && !isActive;
            return (
              <Line
                key={s.key}
                type="monotone"
                yAxisId={s.yAxisId ?? "main"}
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={isActive ? 4 : isDimmed ? 1.5 : 2.5}
                strokeOpacity={isDimmed ? 0.25 : 1}
                strokeLinecap="round"
                strokeDasharray={s.dashed ? "5 4" : undefined}
                dot={{
                  r: isActive ? 4 : 3,
                  fill: s.color,
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 6,
                  stroke: "var(--chart-active-dot)",
                  strokeWidth: 2,
                }}
                connectNulls={s.connectNulls ?? false}
                isAnimationActive={!isDragging}
                animationDuration={isDragging ? 0 : 300}
                animationEasing="ease-out"
                onMouseEnter={() => setHoveredKey(s.key)}
                onMouseLeave={() => setHoveredKey(null)}
                style={{ transition: "stroke-width 200ms ease" }}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>

      <div
        className={`mt-2 ${variant === "singlePlatformProfile" && "pl-12 pr-4"} ${variant === "combinePlatformProfile" && "px-12 pr-14"} ${variant === "workspace" && "pl-12 pr-4"}`}
      >
        <ZoomSlider
          lastIndex={lastIndex}
          range={view}
          onChange={handleRangeChange}
          onDragStateChange={setIsDragging}
          variant={variant}
        />
      </div>
    </div>
  );
}
