"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  LabelList,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { AXIS_STYLE, CF_COLOR, LC_COLOR } from "./constants";
import { buildPlatformSplitData } from "./utils";
import { Column } from "./types";
import {
  BarHoverContext,
  ChartTooltip,
} from "./ui";
import {
  CategoryAxisTick,
  InteractiveRect,
  LightBackground,
  StackTotalLabel,
  StackedSegmentRect,
} from "./bar-shapes";

// =============================================================================
// Chart sections — each owns its OWN local hover state and is wrapped in
// React.memo. This is the core fix for the flicker/jump bug: previously all
// hover state lived on the parent, so hovering ANY chart re-rendered the WHOLE
// tree (all simultaneously-mounted charts), which made recharts replay its
// update/enter animation on every <LabelList>, producing a visible jump.
// Now hovering chart A only re-renders chart A; every other memoized chart
// bails out because its props never changed.
// =============================================================================

export const SolvedTotalCharts = React.memo(function SolvedTotalCharts({
  platformSplitData,
}: {
  platformSplitData: ReturnType<typeof buildPlatformSplitData>;
}) {
  const [stackHover, setStackHover] = useState<string | null>(null);
  const [splitHover, setSplitHover] = useState<string | null>(null);

  const stackLabel = useMemo(() => <StackTotalLabel hideZero />, []);
  const totalAccessor = useCallback(
    (entry: any) =>
      (entry.payload?.leetcode || 0) + (entry.payload?.codeforces || 0),
    [],
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
      <div>
        <p className="text-xs font-semibold text-[var(--text-faint)] mb-1">
          Combined Total
        </p>
        <ResponsiveContainer width="100%" height={260}>
          <BarHoverContext.Provider value={stackHover}>
            <BarChart
              data={platformSplitData}
              margin={{ top: 44, right: 10, left: -10, bottom: 0 }}
              barCategoryGap="30%"
            >
              <XAxis
                dataKey="name"
                tick={AXIS_STYLE}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis hide tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                content={<ChartTooltip onHoverKeyChange={setStackHover} />}
                cursor={false}
              />
              <Bar
                dataKey="leetcode"
                name="LeetCode"
                stackId="a"
                fill={LC_COLOR}
                maxBarSize={50}
                shape={<StackedSegmentRect />}
                isAnimationActive={false}
              />
              <Bar
                dataKey="codeforces"
                name="Codeforces"
                stackId="a"
                fill={CF_COLOR}
                radius={[6, 6, 0, 0]}
                maxBarSize={50}
                shape={<StackedSegmentRect />}
                background={<LightBackground radius={8} />}
                isAnimationActive={false}
              >
                <LabelList
                  content={stackLabel}
                  position="top"
                  offset={10}
                  valueAccessor={totalAccessor}
                />
              </Bar>
            </BarChart>
          </BarHoverContext.Provider>
        </ResponsiveContainer>
      </div>

      <div className="md:border-l md:border-[var(--border-soft)]  md:pl-6">
        <p className="text-xs font-semibold text-[var(--text-faint)] mb-1">
          LeetCode vs Codeforces
        </p>
        <ResponsiveContainer width="100%" height={260}>
          <BarHoverContext.Provider value={splitHover}>
            <BarChart
              data={platformSplitData}
              margin={{ top: 44, right: 10, left: -10, bottom: 0 }}
              barCategoryGap="26%"
              barGap={0}
            >
              <XAxis
                dataKey="name"
                tick={AXIS_STYLE}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis hide tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                content={<ChartTooltip onHoverKeyChange={setSplitHover} />}
                cursor={false}
              />
              <Bar
                dataKey="leetcode"
                name="LeetCode"
                fill={LC_COLOR}
                radius={[5, 5, 0, 0]}
                activeBar={true}
                background={<LightBackground radius={[8, 0, 0, 8]} />}
                shape={(props: any) => (
                  <InteractiveRect {...props} anchor="right" />
                )}
                isAnimationActive={false}
              >
                <LabelList content={stackLabel} position="top" offset={10} />
              </Bar>
              <Bar
                dataKey="codeforces"
                name="Codeforces"
                fill={CF_COLOR}
                radius={[5, 5, 0, 0]}
                activeBar={true}
                background={<LightBackground radius={[0, 8, 8, 0]} />}
                shape={(props: any) => (
                  <InteractiveRect {...props} anchor="left" />
                )}
                isAnimationActive={false}
              >
                <LabelList content={stackLabel} position="top" offset={10} />
              </Bar>
            </BarChart>
          </BarHoverContext.Provider>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

export const GroupedDifficultyChart = React.memo(function GroupedDifficultyChart({
  columns,
  data,
  dataKeyX,
  emptyMessage,
}: {
  columns: Column[];
  data: Record<string, any>[];
  dataKeyX: string;
  emptyMessage?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const stackLabel = useMemo(() => <StackTotalLabel hideZero />, []);
  const axisTick = useMemo(
    () => <CategoryAxisTick data={data} dataKeyX={dataKeyX} />,
    [data, dataKeyX],
  );

  if (emptyMessage && data.length === 0) {
    return (
      <div className="h-[260px] flex items-center justify-center text-sm text-[var(--text-dim)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarHoverContext.Provider value={hover}>
        <BarChart
          data={data}
          margin={{ top: 44, right: 10, left: -10, bottom: 0 }}
          barGap={0}
          barCategoryGap="26%"
        >
          <XAxis
            dataKey={dataKeyX}
            tick={axisTick}
            axisLine={{ stroke: "var(--chart-grid)" }}
            tickLine={false}
          />
          <YAxis hide tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <Tooltip
            content={<ChartTooltip onHoverKeyChange={setHover} />}
            cursor={false}
          />
          {columns.map((c, i) => (
            <Bar
              key={c.userId}
              dataKey={c.userId}
              name={c.name}
              fill={c.color}
              radius={[5, 5, 0, 0]}
              activeBar={true}
              shape={(props: any) => (
                <InteractiveRect
                  {...props}
                  anchor={
                    i === 0
                      ? "right"
                      : i === columns.length - 1
                        ? "left"
                        : "none"
                  }
                />
              )}
              isAnimationActive={false}
            >
              <LabelList content={stackLabel} position="top" offset={10} />
            </Bar>
          ))}
        </BarChart>
      </BarHoverContext.Provider>
    </ResponsiveContainer>
  );
});
