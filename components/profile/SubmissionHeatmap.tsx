"use client";

import { useMemo, useState } from "react";

interface SubmissionHeatmapProps {
  leetcode?: Record<string, number>;
  codeforces?: Record<string, number>;
}

interface DayCell {
  dateObj: Date;
  dateStr: string;
  lcCount: number;
  cfCount: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]; // Sun..Sat, only alternate shown like LeetCode

const CELL_SIZE = 11;
const CELL_GAP = 3;
const MONTH_GAP = 10; // space between month blocks

// Opacity ramp for intensity levels 0 (empty) .. 4 (busiest)
const LEVEL_OPACITY: Record<number, number> = {
  0: 1,
  1: 0.3,
  2: 0.55,
  3: 0.8,
  4: 1,
};

function levelFor(value: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0) return 0;
  const ratio = value / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}

function formatDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SubmissionHeatmap({
  leetcode,
  codeforces,
}: SubmissionHeatmapProps) {
  const isCombined = leetcode !== undefined && codeforces !== undefined;
  const isSingleLC = leetcode !== undefined && codeforces === undefined;

  const [hovered, setHovered] = useState<{
    cell: DayCell;
    x: number;
    y: number;
  } | null>(null);

  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);
  const currentYear = today.getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const lcData = leetcode ?? {};
  const cfData = codeforces ?? {};

  // Years present in the underlying data, always including the current year
  // (current year = rolling last-12-months view; past years = full calendar year)
  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear]);
    Object.keys(isCombined || isSingleLC ? lcData : {}).forEach((ts) =>
      years.add(new Date(Number(ts) * 1000).getFullYear()),
    );
    Object.keys(isCombined || !isSingleLC ? cfData : {}).forEach((ts) =>
      years.add(new Date(Number(ts) * 1000).getFullYear()),
    );
    return Array.from(years).sort((a, b) => b - a);
  }, [leetcode, codeforces, currentYear, isCombined, isSingleLC]);

  // Date range to render: rolling last 365 days for the current year,
  // full Jan 1 - Dec 31 for any past year selected from the dropdown.
  const { rangeStart, rangeEnd } = useMemo(() => {
    if (selectedYear === currentYear) {
      const end = new Date(today);
      const start = new Date(today);
      start.setDate(start.getDate() - 364);
      return { rangeStart: start, rangeEnd: end };
    }
    return {
      rangeStart: new Date(selectedYear, 0, 1),
      rangeEnd: new Date(selectedYear, 11, 31),
    };
  }, [selectedYear, currentYear, today]);

  const days = useMemo(() => {
    const lcMap = new Map(
      Object.entries(lcData).map(([ts, c]) => [
        new Date(Number(ts) * 1000).toDateString(),
        c,
      ]),
    );
    const cfMap = new Map(
      Object.entries(cfData).map(([ts, c]) => [
        new Date(Number(ts) * 1000).toDateString(),
        c,
      ]),
    );

    const raw: {
      dateObj: Date;
      dateStr: string;
      lcCount: number;
      cfCount: number;
      effective: number;
    }[] = [];
    const cursor = new Date(rangeStart);
    while (cursor <= rangeEnd) {
      const dateStr = cursor.toDateString();
      const lcCount = lcMap.get(dateStr) || 0;
      const cfCount = cfMap.get(dateStr) || 0;
      const effective = isCombined
        ? lcCount + cfCount
        : isSingleLC
          ? lcCount
          : cfCount;
      raw.push({
        dateObj: new Date(cursor),
        dateStr,
        lcCount,
        cfCount,
        effective,
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    const maxValue = Math.max(...raw.map((d) => d.effective), 1);

    return raw.map((d) => ({
      dateObj: d.dateObj,
      dateStr: d.dateStr,
      lcCount: d.lcCount,
      cfCount: d.cfCount,
      level: levelFor(d.effective, maxValue),
    })) as DayCell[];
  }, [leetcode, codeforces, isCombined, isSingleLC, rangeStart, rangeEnd]);

  const months = useMemo(() => {
    if (days.length === 0) return [];

    type MonthBlock = {
      key: string;
      label: string;
      weeks: (DayCell | null)[][];
    };
    const blocks: MonthBlock[] = [];
    let currentKey = "";
    let currentWeeks: (DayCell | null)[][] = [];
    let currentWeek: (DayCell | null)[] = [];

    days.forEach((day, idx) => {
      const key = `${day.dateObj.getFullYear()}-${day.dateObj.getMonth()}`;
      const dow = day.dateObj.getDay(); // 0 = Sun

      if (key !== currentKey) {
        if (currentKey !== "") {
          if (currentWeek.length > 0) {
            while (currentWeek.length < 7) currentWeek.push(null);
            currentWeeks.push(currentWeek);
          }
          blocks.push({
            key: currentKey,
            label: MONTH_NAMES[Number(currentKey.split("-")[1])],
            weeks: currentWeeks,
          });
        }
        currentKey = key;
        currentWeeks = [];
        currentWeek = new Array(dow).fill(null);
      }

      currentWeek.push(day);
      if (dow === 6 || idx === days.length - 1) {
        while (currentWeek.length < 7) currentWeek.push(null);
        currentWeeks.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      currentWeeks.push(currentWeek);
    }
    if (currentKey !== "") {
      blocks.push({
        key: currentKey,
        label: MONTH_NAMES[Number(currentKey.split("-")[1])],
        weeks: currentWeeks,
      });
    }

    return blocks;
  }, [days]);

  const accentColor = isSingleLC
    ? "var(--lc)"
    : !isCombined
      ? "var(--cf)"
      : undefined;

  const colorFor = (cell: DayCell) => {
    if (cell.level === 0) return "var(--panel-2)";
    if (isCombined) {
      if (cell.lcCount > 0 && cell.cfCount > 0) return "var(--heatmap-mixed)";
      if (cell.lcCount > 0) return "var(--lc)";
      return "var(--cf)";
    }
    return accentColor as string;
  };

  return (
    <div className="relative ">
      {/* Year selector */}
      <div className="flex items-center justify-end mb-2">
        <div className="text-left w-full mb-2">
          <h3
            className=""
            style={{
              fontFamily: "var(--font-space-grotesk)",
              fontSize: "15px",
              fontWeight: 600,
              // margin: "0 0 14px",
              color: "var(--text)",
            }}
          >
            Submission activity
          </h3>
        </div>
        <div className="relative mb-2">
  <select
    value={selectedYear}
    onChange={(e) => setSelectedYear(Number(e.target.value))}
    className="
      appearance-none
      bg-[var(--panel-2)]
      border border-[var(--border)]
      text-[var(--text)]
      text-xs
      font-mono
      rounded-md
      pl-2.5 pr-6 py-1
      cursor-pointer
      outline-none

      shadow-[var(--shadow-sm)]
      transition-all duration-150 ease-out

      hover:border-[var(--timeline-accent)]
      hover:shadow-[var(--shadow-md)]

      focus:border-[var(--timeline-accent)]
      active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
    "
  >
    {availableYears.map((y) => (
      <option key={y} value={y}>
        {y}
      </option>
    ))}
  </select>

  <svg
    className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[var(--text-faint)]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
</div>
      </div>

      {hovered && (
        <div
          className="fixed z-50 pointer-events-none px-2.5 py-1.5 rounded-md bg-amber-50 dark:bg-[var(--tooltip-bg)] border border-[var(--border)] shadow-lg text-[11px] font-mono whitespace-nowrap"
          style={{
            left: hovered.x,
            top: hovered.y - 8,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="text-[var(--text)] font-semibold mb-0.5">
            {formatDate(hovered.cell.dateObj)}
          </div>
          {isCombined ? (
            <div className="flex flex-col gap-0.5 text-[var(--text-faint)]">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: "var(--lc)" }}
                />
                LeetCode: {hovered.cell.lcCount}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: "var(--cf)" }}
                />
                Codeforces: {hovered.cell.cfCount}
              </span>
            </div>
          ) : (
            <div className="text-[var(--text-faint)]">
              {isSingleLC ? hovered.cell.lcCount : hovered.cell.cfCount}{" "}
              submission
              {(isSingleLC ? hovered.cell.lcCount : hovered.cell.cfCount) === 1
                ? ""
                : "s"}
            </div>
          )}
          <div
            className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0"
            style={{
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: "5px solid var(--tooltip-bg)",
            }}
          />
        </div>
      )}

      <div className="flex overflow-x-auto pb-1">
        {/* Day-of-week labels */}
        <div
          className="grid flex-shrink-0 pr-2 sticky left-0 bg-[var(--panel)]"
          style={{
            gridTemplateRows: `14px repeat(7, ${CELL_SIZE}px)`,
            rowGap: `${CELL_GAP}px`,
          }}
        >
          <div />
          {DAY_LABELS.map((label, i) => (
            <div
              key={i}
              className="text-[10px] leading-[11px] text-[var(--text-faint)] font-mono"
              style={{ height: CELL_SIZE }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Month blocks */}
        <div className="flex items-start" style={{ gap: MONTH_GAP }}>
          {months.map((month) => (
            <div key={month.key} className="flex-shrink-0">
              <div
                className="text-[10px] text-[var(--text-faint)] font-mono mb-3 text-center"
                style={{ height: 11 }}
              >
                {month.label}
              </div>
              <div
                className="grid grid-flow-col"
                style={{
                  gridTemplateRows: `repeat(7, ${CELL_SIZE}px)`,
                  gap: `${CELL_GAP}px`,
                }}
              >
                {month.weeks.map((week, wi) =>
                  week.map((cell, di) => (
                    <div
                      key={`${wi}-${di}`}
                      className="rounded-[3px] transition-transform duration-100 hover:scale-125"
                      style={{
                        width: CELL_SIZE,
                        height: CELL_SIZE,
                        backgroundColor: cell ? colorFor(cell) : "transparent",
                        opacity: cell ? LEVEL_OPACITY[cell.level] : 0,
                        cursor: cell ? "pointer" : "default",
                      }}
                      onMouseEnter={(e) => {
                        if (!cell) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHovered({
                          cell,
                          x: rect.left + rect.width / 2,
                          y: rect.top,
                        });
                      }}
                      onMouseLeave={() => setHovered(null)}
                    />
                  )),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-[var(--text-faint)] font-mono">
        <span>less</span>
        <div className="w-[10px] h-[10px] rounded bg-[var(--panel-2)]" />
        {isCombined ? (
          <>
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: "var(--lc)", opacity: 0.55 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: "var(--lc)", opacity: 1 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: "var(--cf)", opacity: 0.55 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: "var(--cf)", opacity: 1 }}
            />
            <div className="w-[10px] h-[10px] rounded bg-[var(--heatmap-mixed)]" />
          </>
        ) : (
          <>
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: accentColor, opacity: 0.3 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: accentColor, opacity: 0.55 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: accentColor, opacity: 0.8 }}
            />
            <div
              className="w-[10px] h-[10px] rounded"
              style={{ backgroundColor: accentColor, opacity: 1 }}
            />
          </>
        )}
        <span>more</span>
      </div>
    </div>
  );
}
