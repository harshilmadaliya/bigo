"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Flame } from "lucide-react";
import { UserData } from "@/lib/profile/types";

interface MomentumSectionProps {
  data: UserData;
  lastRefresh?: Date | null;
}

function getISOWeekRange(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() + diffToMonday,
  );
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return {
    start: Math.floor(monday.getTime() / 1000),
    end: Math.floor(sunday.getTime() / 1000),
  };
}

function getMonthRange(year: number, month: number) {
  const first = new Date(year, month, 1);
  first.setHours(0, 0, 0, 0);
  const last = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return {
    start: Math.floor(first.getTime() / 1000),
    end: Math.floor(last.getTime() / 1000),
  };
}

function formatDateRangeLabel(startTs: number, endTs: number) {
  const start = new Date(startTs * 1000);
  const end = new Date(endTs * 1000);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString("en-US", opts)}`;
}

function formatMonthLabel(startTs: number) {
  const d = new Date(startTs * 1000);
  return d.toLocaleDateString("en-US", { month: "long" });
}

function computeTrend(data: UserData, lastRefresh?: Date | null) {
  const lcActivity = data.leetcode?.dailySubmissionActivity ?? {};
  const cfActivity = data.codeforces?.dailySubmissionActivity ?? {};
  const merged: Record<string, number> = {};
  const allKeys = new Set([
    ...Object.keys(lcActivity),
    ...Object.keys(cfActivity),
  ]);
  for (const k of allKeys) {
    merged[k] = (lcActivity[k] ?? 0) + (cfActivity[k] ?? 0);
  }
  const entries = Object.entries(merged).map(([ts, count]) => ({
    ts: Number(ts),
    count,
  }));
  entries.sort((a, b) => a.ts - b.ts);

  const now = new Date();
  const thisWeekRange = getISOWeekRange(now);
  const lastWeekDate = new Date(now);
  lastWeekDate.setDate(now.getDate() - 7);
  const lastWeekRange = getISOWeekRange(lastWeekDate);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  thisMonthStart.setHours(0, 0, 0, 0);
  const thisMonthRange = {
    start: Math.floor(thisMonthStart.getTime() / 1000),
    end: Math.floor(now.getTime() / 1000),
  };
  const lastMonthRange = getMonthRange(now.getFullYear(), now.getMonth() - 1);

  const thisWeek = entries
    .filter((e) => e.ts >= thisWeekRange.start && e.ts <= thisWeekRange.end)
    .reduce((s, e) => s + e.count, 0);
  const lastWeek = entries
    .filter((e) => e.ts >= lastWeekRange.start && e.ts <= lastWeekRange.end)
    .reduce((s, e) => s + e.count, 0);
  const thisMonth = entries
    .filter((e) => e.ts >= thisMonthRange.start && e.ts <= thisMonthRange.end)
    .reduce((s, e) => s + e.count, 0);
  const lastMonth = entries
    .filter((e) => e.ts >= lastMonthRange.start && e.ts <= lastMonthRange.end)
    .reduce((s, e) => s + e.count, 0);

  const sparkLabels: string[] = [];
  const sparkValuesLC: number[] = [];
  const sparkValuesCF: number[] = [];
  const nowSec = Date.now() / 1000;
  const oneDay = 86400;
  for (let i = 5; i >= -1; i--) {
    const start = nowSec - (i + 1) * oneDay;
    const end = nowSec - i * oneDay;
    const day = new Date(((start + end) / 2) * 1000);
    const label = day.toLocaleDateString("en-US", { weekday: "short" });
    const lcCount = Object.entries(lcActivity)
      .filter(([ts]) => Number(ts) > start && Number(ts) <= end)
      .reduce((s, [, v]) => s + v, 0);
    const cfCount = Object.entries(cfActivity)
      .filter(([ts]) => Number(ts) > start && Number(ts) <= end)
      .reduce((s, [, v]) => s + v, 0);
    sparkLabels.push(label);
    sparkValuesLC.push(lcCount);
    sparkValuesCF.push(cfCount);
  }

  const activeDays = new Set(
    entries
      .filter((e) => e.count > 0)
      .map((e) => {
        const d = new Date(e.ts * 1000);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      }),
  );

  const anchor = lastRefresh ? new Date(lastRefresh) : new Date();
  anchor.setHours(0, 0, 0, 0);
  const anchorKey = `${anchor.getFullYear()}-${anchor.getMonth()}-${anchor.getDate()}`;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isAnchorToday = anchor.getTime() === today.getTime();

  // Grace period: if anchor is today and no submissions yet, don't break streak
  const cursor = new Date(anchor);
  if (isAnchorToday && !activeDays.has(anchorKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let currentStreak = 0;
  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (activeDays.has(key)) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  let bestStreak = 0;
  {
    const sorted = Array.from(activeDays)
      .map((key) => {
        const [y, m, d] = key.split("-").map(Number);
        return new Date(y, m, d).getTime() / 1000;
      })
      .sort((a, b) => a - b);
    let run = 0;
    for (let i = 0; i < sorted.length; i++) {
      if (i === 0 || sorted[i] - sorted[i - 1] !== 86400) {
        run = 1;
      } else {
        run++;
      }
      bestStreak = Math.max(bestStreak, run);
    }
  }

  return {
    thisWeek,
    lastWeek,
    thisMonth,
    lastMonth,
    thisWeekLabel: formatDateRangeLabel(thisWeekRange.start, thisWeekRange.end),
    lastWeekLabel: formatDateRangeLabel(lastWeekRange.start, lastWeekRange.end),
    thisMonthLabel: formatMonthLabel(thisMonthRange.start),
    lastMonthLabel: formatMonthLabel(lastMonthRange.start),
    sparkLabels,
    sparkValuesLC,
    sparkValuesCF,
    currentStreak,
    bestStreak,
  };
}

function getDelta(current: number, previous: number) {
  if (previous === 0 && current > 0)
    return { direction: "up" as const, pct: "+∞" };
  if (previous === 0 && current === 0)
    return { direction: "flat" as const, pct: "0%" };
  const diff = current - previous;
  const pct = ((diff / previous) * 100).toFixed(0);
  const sign = diff > 0 ? "+" : "";
  return {
    direction:
      diff > 0
        ? ("up" as const)
        : diff < 0
          ? ("down" as const)
          : ("flat" as const),
    pct: `${sign}${pct}%`,
  };
}

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "11px",
  fontFamily: "var(--font-jetbrains-mono)",
};

function AnimatedBarShape(props: any) {
  const {
    x,
    y,
    width,
    height,
    fill,
    fillOpacity,
    payload,
    isHovered,
    onMouseEnter,
    onMouseLeave,
  } = props;
  const isToday = payload?.isToday;
  // const grow = isHovered ? 6 : 0;

  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      rx={4}
      fill={fill}
      stroke={isToday ? "var(--text)" : "none"}
      strokeWidth={isToday ? 1.25 : 0}
      strokeOpacity={0.9}
      initial={false}
      animate={{
        opacity: fillOpacity ?? 1,
        // y: y - grow,
        height: height,
        // scale : isHovered ? 1.15 : 1
      }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: "pointer" }}
    />
  );
}

function AxisTick({ x, y, payload, index, isToday }: any) {
  return (
    <text
      x={x}
      y={y + 12}
      textAnchor="middle"
      fontSize={9.5}
      fontFamily="var(--font-jetbrains-mono)"
      fontWeight={isToday ? 700 : 400}
      fill={isToday ? "var(--text)" : "var(--text-faint)"}
    >
      {payload.value}
    </text>
  );
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0]?.payload;
  if (!data) return null;

  const items: { label: string; value: number; color: string }[] = [];
  if (data.leetcode > 0)
    items.push({ label: "LeetCode", value: data.leetcode, color: "var(--lc)" });
  if (data.codeforces > 0)
    items.push({
      label: "Codeforces",
      value: data.codeforces,
      color: "var(--cf)",
    });
  if (items.length === 0) return null;

  return (
    <div style={TOOLTIP_STYLE} className="p-2">
      <div
        className=""
        style={{
          marginBottom: 4,
          fontSize: 10,
          color: "var(--text-faint)",
          fontFamily: "var(--font-jetbrains-mono)",
        }}
      >
        {data.label}
      </div>
      {items.map((item) => (
        <div
          key={item.label}
          // className="text-non"
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 5,
            fontSize: 11,
            fontFamily: "var(--font-jetbrains-mono)",
          }}
        >
          <span style={{ color: item.color }}>{item.label} : </span>
          <span style={{ color: "var(--text)" }}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function MomentumSection({
  data,
  lastRefresh,
}: MomentumSectionProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const lc = data?.leetcode ?? {};
  const cf = data?.codeforces ?? {};
  const lcContestStats = lc?.leetcodeContestStats ?? {};
  const cfContestStats = cf?.codeforcesContestStats ?? {};

  const lcHistory = lc?.leetcodeContestsHistory ?? [];
  const cfHistory = cf?.codeforcesContestsHistory ?? [];

  const lastLC = lcHistory.length > 0 ? lcHistory[lcHistory.length - 1] : null;
  const lastCF = cfHistory.length > 0 ? cfHistory[cfHistory.length - 1] : null;

  const lcQStats = lc?.leetCodeQuestionStats ?? {};
  const totalSolved = lcQStats.total ?? 0;

  const trend = useMemo(
    () => computeTrend(data, lastRefresh),
    [data, lastRefresh],
  );

  const lcStreak = lc?.streakStats?.maxStreak ?? 0;
  const cfStreak = cf?.streakStats?.maxStreak ?? 0;
  const bestStreak = Math.max(lcStreak, cfStreak);
  const totalActiveDays = lc?.streakStats?.totalActiveDays ?? 0;

  const lcRating = Math.round(lcContestStats?.contestRating ?? 0);
  const cfRating = cfContestStats?.currentRating ?? 0;

  const lcNextMilestone = lcRating < 1500 ? 1500 - lcRating : 0;
  const cfNextTitle = cfRating < 1200 ? 1200 - cfRating : 0;

  const cfTitle = cfContestStats?.currentTitle ?? "Unrated";

  const topicStats = lc?.topicStats ?? {};
  const focusTopics = useMemo(() => {
    return Object.entries(topicStats)
      .filter(([, v]) => v <= 3)
      .sort(([, a], [, b]) => a - b)
      .slice(0, 7);
  }, [topicStats]);

  const progressInRatingCF = cfRating - (lastCF?.oldRating || 0);
  const progressInRatingLC = lcRating - lcHistory[lcHistory.length - 2]?.rating;

  const activeIndex = hoveredIndex ?? trend.sparkLabels.length - 1;
  const activeLabel = trend.sparkLabels[activeIndex];
  const activeLC = trend.sparkValuesLC[activeIndex] ?? 0;
  const activeCF = trend.sparkValuesCF[activeIndex] ?? 0;
  const activeTotal = activeLC + activeCF;
  const isActiveToday = activeIndex === trend.sparkLabels.length - 1;

  return (
    <div>
      <div className="flex items-center gap-2.5 mb-[18px] mt-[52px]">
        <span className="font-mono text-xs text-[var(--text-faint)]">O&#40;1&#41;</span>
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold m-0 text-[var(--text)]">
          Momentum
        </h2>
        <div className="flex-1 h-px bg-[var(--border-soft)]" />
      </div>

      <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {/* LC last contest */}
        <div
          className=" relative overflow-hidden rounded-[14px]
          bg-[var(--panel)] p-5
          transition-all duration-300 ease-out
          hover:-translate-y-0.5
          hover:shadow-[var(--shadow-lg)]
          "
        >
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div>
              <div className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[var(--lc)]">
                Last contest — LeetCode
              </div>
              <div className="font-mono text-[11.5px] text-[var(--text-faint)] mt-0.5">
                {lastLC ? lastLC.title : "No contests yet"}
              </div>
            </div>
            {lastLC && (
              <>
                {progressInRatingLC > 0 ? (
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] flex items-center gap-1 shrink-0">
                    ▲ +{Math.abs(progressInRatingLC)}
                  </span>
                ) : (
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] flex items-center gap-1 shrink-0">
                    ▼ -{Math.abs(progressInRatingLC)}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="font-mono font-bold text-2xl mb-1">
            {lcRating}{" "}
            <span className="text-[13px] text-[var(--text-faint)] font-normal">
              rating
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[var(--border-soft)] text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">Rank</span>
            <span className="text-[var(--text)] font-mono font-semibold">
              {lastLC ? lastLC.ranking.toLocaleString() : "—"}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[var(--border-soft)] text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">Solved</span>
            <span className="text-[var(--lc)] font-mono font-semibold">
              {lastLC
                ? `${lastLC.problemsSolved} / ${lastLC.totalProblems} problems`
                : "—"}
            </span>
          </div>
          {/* <div className="flex justify-between items-center pt-2 text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">
              To next milestone
            </span>
            <span className="text-[var(--lc)] font-mono font-semibold">
              {lcNextMilestone} pts → 1500
            </span>
          </div> */}
        </div>

        {/* CF last contest */}
        <div
          className="relative overflow-hidden rounded-[14px]
          bg-[var(--panel)] p-5
          transition-all duration-300 ease-out
          hover:-translate-y-0.5
          hover:shadow-[var(--shadow-lg)]"
        >
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div>
              <div className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[var(--cf)]">
                Last contest — Codeforces
              </div>
              <div className="font-mono text-[11.5px] text-[var(--text-faint)] mt-0.5">
                {lastCF ? lastCF.contestName : "No contests yet"}
              </div>
            </div>
            {lastCF && (
              <>
                {progressInRatingCF > 0 ? (
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] flex items-center gap-1 shrink-0">
                    ▲ +{Math.abs(progressInRatingCF)}
                  </span>
                ) : (
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] flex items-center gap-1 shrink-0">
                    ▼ -{Math.abs(progressInRatingCF)}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="font-mono font-bold text-2xl mb-1">
            {cfRating}{" "}
            <span className="text-[13px] text-[var(--text-faint)] font-normal">
              rating
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[var(--border-soft)] text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">Rank</span>
            <span className="text-[var(--text)] font-mono font-semibold">
              {lastCF ? lastCF.rank.toLocaleString() : "—"}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[var(--border-soft)] text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">Title</span>
            <span className="text-[var(--cf)] font-mono font-semibold">
              {cfTitle}
            </span>
          </div>
          {/* <div className="flex justify-between items-center pt-2 text-[12.5px]">
            <span className="text-[var(--text-faint)] font-mono">
              To next title
            </span>
            <span className="text-[var(--cf)] font-mono font-semibold">
              {cfNextTitle} pts → Pupil
            </span>
          </div> */}
        </div>
      </div>

      {/* Solving activity */}
      <div
        className="rounded-[14px] bg-[var(--panel)] p-5 mt-4 
    transition-all duration-300 ease-out
          hover:-translate-y-0.5
          hover:shadow-[var(--shadow-lg)]"
      >
        <h3 className="font-[family-name:var(--font-space-grotesk)] text-[15px] font-semibold m-0 mb-3.5 text-[var(--text)]">
          Solving activity{" "}
          <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
            — this week ({trend.thisWeekLabel}) · {trend.thisMonthLabel}{" "}
            snapshot
          </span>
        </h3>
        <div className="grid grid-cols-4 gap-3 mb-4">
          <TrendTile
            label="This week"
            value={trend.thisWeek}
            delta={getDelta(trend.thisWeek, trend.lastWeek)}
            dateRange={trend.thisWeekLabel}
          />
          <TrendTile
            label="Last week"
            value={trend.lastWeek}
            dim
            dateRange={trend.lastWeekLabel}
          />
          <TrendTile
            label="This month"
            value={trend.thisMonth}
            delta={getDelta(trend.thisMonth, trend.lastMonth)}
            dateRange={trend.thisMonthLabel}
          />
          <TrendTile
            label="Last month"
            value={trend.lastMonth}
            dim
            dateRange={trend.lastMonthLabel}
          />
        </div>
        <div className="h-[110px] relative flex outline-none gap-6">
          <div className="flex-1 flex min-w-0">
            <ResponsiveContainer
              width="70%"
              height="100%"
              className={"outline-none"}
            >
              <BarChart
                data={trend.sparkLabels.map((l, i) => ({
                  label: l,
                  leetcode: trend.sparkValuesLC[i],
                  codeforces: trend.sparkValuesCF[i],
                  isToday: i === trend.sparkLabels.length - 1, // rightmost = today
                }))}
                style={{ outline: "none" }}
                className="outline-none"
              >
                <XAxis
                  dataKey="label"
                  tick={(props) => (
                    <AxisTick
                      {...props}
                      isToday={props.index === trend.sparkLabels.length - 1}
                    />
                  )}
                  axisLine={true}
                  tickLine={false}
                  // className="outline-none"
                  style={{ outline: "none" }}
                />
                <YAxis hide />
                <Bar
                  dataKey="leetcode"
                  name="LeetCode"
                  stackId="a"
                  barSize={14}
                  shape={(props: any) => (
                    <AnimatedBarShape
                      {...props}
                      isHovered={hoveredIndex === props.index}
                    />
                  )}
                >
                  {trend.sparkValuesLC.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill="var(--lc)"
                      fillOpacity={
                        hoveredIndex === null || hoveredIndex === idx ? 1 : 0.25
                      }
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="codeforces"
                  name="Codeforces"
                  stackId="a"
                  barSize={14}
                  shape={(props: any) => (
                    <AnimatedBarShape
                      {...props}
                      isHovered={hoveredIndex === props.index}
                    />
                  )}
                >
                  {trend.sparkValuesLC.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill="var(--cf)"
                      fillOpacity={
                        hoveredIndex === null || hoveredIndex === idx ? 1 : 0.25
                      }
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    />
                  ))}
                </Bar>
                {/* <Tooltip
                content={<CustomTooltip />}
                // contentStyle={TOOLTIP_STYLE}
                cursor={{ fill: "var(--border-soft)", opacity: 0.3 }}
                shared={false}
              /> */}
              </BarChart>
            </ResponsiveContainer>
            <div className=" h-full flex items-center pl-4">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                <div className="font-mono text-xs text-[var(--text-faint)]">
                  {isActiveToday ? "Today" : activeLabel}
                </div>
                <div className="font-mono font-bold text-2xl text-[var(--text)] mt-1">
                  {activeTotal}{" "}
                  <span className="text-sm font-normal text-[var(--text-faint)]">
                    submissions
                  </span>
                </div>
                <div className="font-mono text-xs text-[var(--text-faint)] mt-1.5">
                  <span style={{ color: "var(--lc)" }}>LC {activeLC}</span>
                  {"  ·  "}
                  <span style={{ color: "var(--cf)" }}>CF {activeCF}</span>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="w-[180px] shrink-0 h-full flex flex-col justify-center">
            <div className=" items-center ">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400 shrink-0" />
                <span className="font-mono font-bold text-[28px] leading-none text-[var(--text)]">
                  {trend.currentStreak}
                </span>
              </div>
              <span className="font-mono text-xs text-[var(--text-faint)]">
                submission streak
              </span>
            </div>
            <div className="font-mono text-[11px] text-[var(--text-faint)] ">
              longest: {trend.bestStreak} days
            </div>
          </div>
        </div>
      </div>

      {/* Streak nudge + Milestones */}
      {/* <div className="grid grid-cols-2 gap-4 mt-4 max-md:grid-cols-1">
        Streak nudge
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-5 transition-[border-color,transform] duration-200 hover:border-[var(--hover-border)]">
          <div className="flex items-center gap-4">
            <div className="w-[52px] h-[52px] shrink-0 rounded-[14px] bg-gradient-to-br from-[var(--lc-chip-from)] to-[var(--lc-chip-to)] flex items-center justify-center text-2xl border border-[var(--lc-dim)]">
              🔥
            </div>
            <div className="flex-1">
              <div className="font-[family-name:var(--font-space-grotesk)] text-[14.5px] font-semibold text-[var(--text)]">
                No submissions logged today
              </div>
              <div className="text-xs text-[var(--text-dim)] mt-1 leading-relaxed">
                Current streak is <strong className="text-[var(--lc)]">{bestStreak} days</strong>{" "}
                on LeetCode — solve one problem today to keep it going.
              </div>
            </div>
          </div>
          <button className="mt-3 font-mono text-xs font-bold text-[var(--bg)] bg-[var(--lc)] border-none px-3.5 py-2 rounded-lg cursor-pointer transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(255,161,22,0.18)]">
            Solve today&apos;s problem →
          </button>
        </div>

        Milestones
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-5 transition-[border-color,transform] duration-200 hover:border-[var(--hover-border)]">
          <h3 className="font-[family-name:var(--font-space-grotesk)] text-[15px] font-semibold m-0 mb-3.5 text-[var(--text)]">
            Milestones{" "}
            <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
              — you&apos;re close
            </span>
          </h3>
          <ProgressRow label="500 total problems solved" current={totalSolved} total={500} color="linear-gradient(90deg,var(--lc),var(--lc-progress-tint))" />
          <ProgressRow label="Codeforces Pupil (1200 rating)" current={cfRating} total={1200} />
          <ProgressRow label="30-day active-day streak" current={Math.min(totalActiveDays, 30)} total={30} color="linear-gradient(90deg,var(--streak-gradient-a),var(--streak-gradient-b))" last />
        </div>
      </div> */}

      {/* Focus recommendation */}
      {/* {focusTopics.length > 0 && (
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-5 mt-4 transition-[border-color,transform] duration-200 hover:border-[var(--hover-border)]">
          <h3 className="font-[family-name:var(--font-space-grotesk)] text-[15px] font-semibold m-0 mb-3.5 text-[var(--text)]">
            Focus recommendation{" "}
            <span className="font-mono text-xs font-normal text-[var(--text-faint)]">
              — lightly practiced topics worth another pass
            </span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {focusTopics.map(([topic, count]) => (
              <span
                key={topic}
                className="flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--panel-2)] text-[var(--text-dim)] border-[var(--lc-dim)]"
              >
                {topic.charAt(0).toUpperCase() + topic.slice(1)}{" "}
                <span className="text-[var(--text-faint)]">· {count} solved</span>
              </span>
            ))}
          </div>
        </div>
      )} */}
    </div>
  );
}

function TrendTile({
  label,
  value,
  delta,
  dim,
  dateRange,
}: {
  label: string;
  value: number;
  delta?: { direction: "up" | "down" | "flat"; pct: string };
  dim?: boolean;
  dateRange?: string;
}) {
  return (
    <div className="rounded-[10px] border border-[var(--border-soft)] bg-[var(--panel-2)] px-3.5 py-3">
      <div className="font-mono text-[10.5px] text-[var(--text-faint)] uppercase tracking-[0.03em]">
        {label}
      </div>
      <div
        className={`font-mono font-bold text-xl mt-1 ${dim ? "text-[var(--text-dim)]" : "text-[var(--text)]"}`}
      >
        {value}
      </div>
      {dateRange && (
        <div className="font-mono text-[10px] text-[var(--text-faint)] mt-0.5">
          {dateRange}
        </div>
      )}
      {delta && (
        <span
          className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded-full mt-1.5 ${
            delta.direction === "up"
              ? "bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]"
              : delta.direction === "down"
                ? "bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]"
                : "bg-[var(--panel-2)] text-[var(--text-faint)]"
          }`}
        >
          {delta.direction === "up"
            ? "▲"
            : delta.direction === "down"
              ? "▼"
              : "—"}{" "}
          {delta.pct}
        </span>
      )}
    </div>
  );
}

function ProgressRow({
  label,
  current,
  total,
  color,
  last,
}: {
  label: string;
  current: number;
  total: number;
  color?: string;
  last?: boolean;
}) {
  const pct = Math.min((current / total) * 100, 100);
  return (
    <div className={`${last ? "" : "mb-4"}`}>
      <div className="flex justify-between font-mono text-xs text-[var(--text-dim)] mb-1.5">
        <span>{label}</span>
        <span>
          {current} / {total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[var(--panel-2)] overflow-hidden border border-[var(--border-soft)]">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${pct}%`,
            background:
              color ||
              "linear-gradient(90deg,var(--cf),var(--cf-progress-tint))",
          }}
        />
      </div>
    </div>
  );
}
