"use client";

import React, { useMemo, useState } from "react";
import CountUp from "react-countup";
import { CF_COLOR, LC_COLOR } from "./constants";
import {
  buildPeriodMemberDetails,
  buildPeriodTotals,
  getPeriodLabel,
} from "./utils";
import { Column, MemberPeriodDetail, Period, PeriodTotal } from "./types";
import { Card, TabGroup } from "./ui";

// Tiny histogram (CSS bars): one row per member with a short colored bar whose
// width is proportional to the member's total within the selected period.
const MemberTotalMiniBars = React.memo(function MemberTotalMiniBars({ data }: { data: PeriodTotal[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  return (
    <div className="flex flex-col justify-center gap-1.5">
      {data.map((d) => (
        <div key={d.userId} className="flex items-center gap-2">
          <span className="w-12 truncate text-[10px] text-zinc-500 dark:text-zinc-400">{d.name}</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${(d.total / max) * 100}%`, background: d.color }}
            />
          </div>
          <span className="w-5 text-right text-[11px] font-bold" style={{ color: d.color }}>
            {d.total}
          </span>
        </div>
      ))}
    </div>
  );
});

// Per-friend detail block: member-color dot + name, a big StreakBlock-style
// count-up total, and the LeetCode / Codeforces counts shown separately.
const MemberTotalBlock = React.memo(function MemberTotalBlock({
  detail,
}: {
  detail: MemberPeriodDetail;
}) {
  return (
    <div className="flex flex-col items-start gap-1 min-w-0">
      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: detail.color }} />
        <span className="truncate">{detail.name}</span>
      </span>
      <div className="font-mono font-bold text-[30px] leading-none" style={{ color: detail.color }}>
        <CountUp end={detail.total} duration={1} />
      </div>
      <span className="font-mono text-[11px] leading-none text-zinc-400 dark:text-zinc-500">
        <span style={{ color: LC_COLOR }}>LC {detail.leetcode}</span>
        <span className="mx-1.5">·</span>
        <span style={{ color: CF_COLOR }}>CF {detail.codeforces}</span>
      </span>
    </div>
  );
});

// "Today Solved" card: Today / Week / Month tabs. Kept at the section's fixed
// height — the body is a single compact row: per-member counts (2/3) +
// a tiny histogram (1/3).
export const TodaySolvedCard = React.memo(function TodaySolvedCard({ columns }: { columns: Column[] }) {
  const [todayTab, setTodayTab] = useState<Period>("today");
  const totals = useMemo(() => buildPeriodTotals(columns, todayTab), [columns, todayTab]);
  const details = useMemo(() => buildPeriodMemberDetails(columns, todayTab), [columns, todayTab]);
  const periodLabel = useMemo(() => getPeriodLabel(todayTab), [todayTab]);

  return (
    <Card
      title="Today Solved"
      subtitle={periodLabel}
      className="my-2 h-44"
      action={
        <TabGroup
          value={todayTab}
          onChange={setTodayTab}
          tabs={[
            { key: "today", label: "Today" },
            { key: "week", label: "Week" },
            { key: "month", label: "Month" },
          ]}
        />
      }
    >
      <div className="flex items-center gap-4">
        <div className="flex-[2] justify-between min-w-0">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 h-full">
            {details.map((d) => (
              <MemberTotalBlock key={d.userId} detail={d} />
            ))}
          </div>
        </div>
        <div className="flex-1 my-auto min-w-0 lg:border-l lg:border-zinc-100 lg:dark:border-zinc-800 lg:pl-4">
          <MemberTotalMiniBars data={totals} />
        </div>
      </div>
    </Card>
  );
});
