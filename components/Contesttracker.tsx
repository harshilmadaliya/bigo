"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Contest = {
  platform: "leetcode" | "codeforces";
  name: string;
  startTime: number;
  duration: number;
  url: string;
};

type ContestWithId = Contest & { id: string };
type Status = "ongoing" | "upcoming" | "completed";
type Platform = "all" | "leetcode" | "codeforces";

interface ContestTrackerProps {
  contests: Contest[];
}

// ─── Theme ────────────────────────────────────────────────────────────────────
// LeetCode / Codeforces brand colors are intentionally kept unchanged.

const THEME_STYLE = `
  .ct-root {
    --ct-bg-page: var(--bg);
    --ct-bg-card: var(--panel);
    --ct-bg-card2: var(--panel-2);
    --ct-bg-hover: color-mix(
  in srgb,
  var(--ct-bg-card) 94%,
  var(--ct-text-1) 6%
);

    --ct-border: var(--border);
    --ct-border-hover: var(--timeline-accent);

    --ct-text-1: var(--text);
    --ct-text-2: var(--text-dim);
    --ct-text-3: var(--text-faint);

    --ct-accent: var(--timeline-accent);

    --ct-shadow: var(--shadow-sm);
    --ct-shadow-card: var(--shadow-md);
    --ct-shadow-hover: var(--shadow-md);

    /* Status */
    --ct-status-on-bg: var(--success-bg);
    --ct-status-on-text: var(--success);

    --ct-status-up-bg: var(--warning-bg);
    --ct-status-up-text: var(--warning);

    --ct-status-done-bg: var(--panel-2);
    --ct-status-done-text: var(--text-faint);

    /* Countdown */
    --ct-countdown-on-bg: var(--success-bg);
    --ct-countdown-on-text: var(--success);

    --ct-countdown-up-bg: var(--warning-bg);
    --ct-countdown-up-text: var(--warning);

    /* Calendar */
    --ct-calendar-selected-bg: color-mix(
      in srgb,
      var(--timeline-accent) 10%,
      var(--panel)
    );

    --ct-calendar-selected-border: var(--timeline-accent);

    --ct-calendar-today-bg: color-mix(
      in srgb,
      var(--timeline-accent) 7%,
      var(--panel)
    );

    --ct-calendar-today-num: color-mix(
      in srgb,
      var(--timeline-accent) 15%,
      var(--panel)
    );

    --ct-calendar-today-text: var(--timeline-accent);

    /* Platform icon backgrounds — brand colors remain unchanged */
    --ct-lc-icon-bg: #fff7ed;
    --ct-cf-icon-bg: #eff6ff;

    /* Filter */
    --ct-filter-active-bg: color-mix(
      in srgb,
      var(--timeline-accent) 10%,
      var(--panel)
    );

    --ct-filter-active-text: var(--timeline-accent);
    --ct-filter-active-border: var(--timeline-accent);
  }

  @keyframes ct-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: .35; }
  }

  @keyframes ct-fadein {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .ct-pulse {
    animation: ct-pulse 1.6s ease-in-out infinite;
  }

  .ct-fadein {
    animation: ct-fadein .22s ease-out;
  }

  /* ── Calendar cells ─────────────────────────────────────────────────────── */

  .ct-day {
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      box-shadow 150ms ease;
  }

  .ct-day:hover {
    background: var(--ct-bg-hover) !important;
  }

  .ct-day[data-selected="true"]:hover {
    background: var(--ct-calendar-selected-bg) !important;
  }

  /* ── Navigation ─────────────────────────────────────────────────────────── */

  .ct-nav-btn {ct-filter-btn
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease,
      box-shadow 150ms ease;
  }

  .ct-nav-btn:hover {
    background: var(--ct-bg-hover) !important;
    border-color: var(--ct-border-hover) !important;
    color: var(--ct-text-1) !important;
    box-shadow: var(--ct-shadow) !important;
  }

  .ct-nav-btn:active {
    box-shadow: inset 0 1px 3px rgba(20, 19, 17, 0.12) !important;
  }

  /* ── Filters ────────────────────────────────────────────────────────────── */

  .ct-filter-btn {
    transition:
      background-color 150ms ease,
      // border-color 150ms ease,
      color 150ms ease,
      box-shadow 150ms ease;
  }

  .ct-filter-btn:hover {
    background: var(--ct-bg-hover) !important;
    // border-color: var(--ct-border-hover) !important;
    color: var(--ct-text-1) !important;
    box-shadow: var(--ct-shadow) !important;
  }

  .ct-filter-btn[data-active="true"]:hover {
    background: var(--ct-filter-active-bg) !important;
    //border-color: var(--ct-filter-active-border) !important;
    color: var(--ct-filter-active-text) !important;
  }

  .ct-filter-btn:active {
    box-shadow: inset 0 1px 3px rgba(20, 19, 17, 0.10) !important;
  }

  /* ── Contest card ───────────────────────────────────────────────────────── */

  .ct-card {
    transition:
      border-color 160ms ease,
      transform 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .ct-card:hover {
    // border-color: color-mix(
    // in srgb,
    // var(--timeline-accent) 45%,
    // var(--ct-border)
  ) !important;
  transform: translateY(-1px);
  box-shadow: var(--ct-shadow-hover) !important;
  }

  /* ── Open button ────────────────────────────────────────────────────────── */

  .ct-open-btn {
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease,
      box-shadow 150ms ease,
      transform 150ms ease;
  }

  .ct-open-btn:hover {
    background: var(--ct-accent) !important;
    border-color: var(--ct-accent) !important;
    color: #fff !important;
    box-shadow: var(--ct-shadow) !important;
  }

  .ct-open-btn:active {
    transform: translateY(0);
    box-shadow: inset 0 1px 3px rgba(20, 19, 17, 0.14) !important;
  }

  /* ── Sidebar ────────────────────────────────────────────────────────────── */

  .ct-sidebar-row {
    transition:
      background-color 150ms ease,
      //border-color 150ms ease,
      box-shadow 150ms ease;
    //border: 1px solid transparent;
  }

  .ct-sidebar-row:hover {
  background: color-mix(
    in srgb,
    var(--ct-bg-card) 97%,
    var(--ct-text-1) 3%
  ) !important;
  // border-color: color-mix(
  //   in srgb,
  //   var(--timeline-accent) 30%,
  //   var(--ct-border)
  // ) !important;
  box-shadow: var(--ct-shadow) !important;
}

  .ct-sidebar-row:active {
    box-shadow: inset 0 1px 3px rgba(20, 19, 17, 0.10) !important;
  }

  /* ── Mobile ─────────────────────────────────────────────────────────────── */

  .ct-mobile-tabs {
    display: none;
  }

  @media (max-width: 768px) {
    .ct-layout {
      flex-direction: column !important;
    }

    .ct-sidebar {
      width: 100% !important;
      position: static !important;
    }

    .ct-mobile-tabs {
      display: flex !important;
    }

    .ct-cal-col[data-hidden="true"] {
      display: none !important;
    }

    .ct-sidebar[data-hidden="true"] {
      display: none !important;
    }
  }

  @media (min-width: 769px) {
    .ct-cal-col {
      display: block !important;
    }

    .ct-sidebar {
      display: flex !important;
    }
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getContestStartTime = (
  startTime: number | string
): number => {
  if (typeof startTime === "number") {
    return startTime < 1e12
      ? startTime * 1000
      : startTime;
  }

  return new Date(startTime).getTime();
};

function getStatus(c: ContestWithId, now: number): Status {
  const start = new Date(c.startTime).getTime();
  const end = start + c.duration * 1000;

  if (now < start) return "upcoming";
  if (now <= end) return "ongoing";

  return "completed";
}

function fmtDuration(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);

  if (!h) return `${m}m`;
  if (!m) return `${h}h`;

  return `${h}h ${m}m`;
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

function fmtCountdown(ms: number): string {
  if (ms <= 0) return "now";

  const s = Math.floor(ms / 1000);

  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;

  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${sec}s`;

  return `${m}m ${sec}s`;
}

function toDateKey(ts: number) {
  const d = new Date(ts);

  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function groupByDate(contests: ContestWithId[]) {
  const map: Record<string, ContestWithId[]> = {};

  contests.forEach((contest) => {
    const key = toDateKey(new Date(contest.startTime).getTime());

    (map[key] = map[key] ?? []).push(contest);
  });

  return map;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function LCIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0z"
        fill="#FFA116"
      />
      <path
        d="M18.952 16.093a1.378 1.378 0 0 0 0 1.951l1.363 1.364a1.378 1.378 0 0 0 1.951-1.951l-1.363-1.364a1.378 1.378 0 0 0-1.951 0z"
        fill="#B3B3B3"
      />
    </svg>
  );
}

function CFIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="0" y="10" width="6" height="14" rx="1" fill="#1E90FF" />
      <rect x="9" y="4" width="6" height="20" rx="1" fill="#FF4B4B" />
      <rect x="18" y="7" width="6" height="17" rx="1" fill="#1E90FF" />
    </svg>
  );
}

function PlatformIcon({
  platform,
  size = 16,
}: {
  platform: string;
  size?: number;
}) {
  return platform === "leetcode" ? (
    <LCIcon size={size} />
  ) : (
    <CFIcon size={size} />
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Status }) {
  const config = {
    ongoing: {
      bg: "var(--ct-status-on-bg)",
      color: "var(--ct-status-on-text)",
      dot: "var(--success)",
      label: "Ongoing",
    },
    upcoming: {
      bg: "var(--ct-status-up-bg)",
      color: "var(--ct-status-up-text)",
      dot: "var(--warning)",
      label: "Upcoming",
    },
    completed: {
      bg: "var(--ct-status-done-bg)",
      color: "var(--ct-status-done-text)",
      dot: "var(--text-faint)",
      label: "Completed",
    },
  }[status];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 9px",
        borderRadius: 999,
        background: config.bg,
        color: config.color,
        fontSize: 10,
        fontWeight: 700,
        whiteSpace: "nowrap",
        border: "1px solid transparent",
      }}
    >
      <span
        className={status === "ongoing" ? "ct-pulse" : ""}
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: config.dot,
          flexShrink: 0,
        }}
      />

      {config.label}
    </span>
  );
}

// ─── Contest Card ─────────────────────────────────────────────────────────────

function ContestCard({
  contest,
  now,
}: {
  contest: ContestWithId;
  now: number;
}) {
  const status = getStatus(contest, now);

  const start = new Date(contest.startTime).getTime();
  const end = start + contest.duration * 1000;

  // IMPORTANT: brand colors intentionally unchanged.
  const accentColor =
    contest.platform === "leetcode" ? "#FFA116" : "#1E90FF";

  return (
    <div
      className={`ct-card border border-[var(--ct-border)]  ${contest.platform == "leetcode" ? "hover:border-[var(--lc)]" : "hover:border-[var(--cf)]"}`}
      onClick={() => window.open(contest.url, "_blank")}
      style={{
        background: "var(--ct-bg-card2)",
        //border: "1px solid var(--ct-border)",
        borderRadius: 14,
        padding: "15px 15px 15px 19px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Platform accent */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: accentColor,
          borderRadius: "14px 0 0 14px",
        }}
      />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            minWidth: 0,
            flex: 1,
          }}
        >
          <PlatformIcon platform={contest.platform} size={15} />

          <span
            style={{
              fontSize: 13,
              fontWeight: 650,
              color: "var(--ct-text-1)",
              lineHeight: 1.35,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {contest.name}
          </span>
        </div>

        <StatusBadge status={status} />
      </div>

      {/* Time information */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 4,
        }}
      >
        {[
          {
            label: "Start",
            value: fmtTime(contest.startTime),
          },
          {
            label: "End",
            value: fmtTime(end),
          },
          {
            label: "Duration",
            value: fmtDuration(contest.duration),
          },
        ].map(({ label, value }) => (
          <div key={label}>
            <div
              style={{
                fontSize: 9,
                fontWeight: 700,
                color: "var(--ct-text-3)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 3,
              }}
            >
              {label}
            </div>

            <div
              style={{
                color: "var(--ct-text-2)",
                fontSize: 12,
                fontWeight: 550,
              }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Countdown */}
      {status === "ongoing" && (
        <div
          style={{
            marginTop: 12,
            padding: "6px 10px",
            background: "var(--ct-countdown-on-bg)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 11,
            color: "var(--ct-countdown-on-text)",
            fontWeight: 650,
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <span
            className="ct-pulse"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--ct-countdown-on-text)",
              display: "inline-block",
            }}
          />

          Ends in {fmtCountdown(end - now)}
        </div>
      )}

      {status === "upcoming" && (
        <div
          style={{
            marginTop: 12,
            padding: "6px 10px",
            background: "var(--ct-countdown-up-bg)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 11,
            color: "var(--ct-countdown-up-text)",
            fontWeight: 650,
            display: "inline-flex",
          }}
        >
          Starts in {fmtCountdown(start - now)}
        </div>
      )}

      {/* Open */}
      <button
        className="ct-open-btn mx-2"
        onClick={(e) => {
          e.stopPropagation();
          window.open(contest.url, "_blank");
        }}
        style={{
          marginTop: 13,
          padding: "6px 12px",
          background: "transparent",
          border: "1px solid var(--ct-border)",
          borderRadius: 8,
          fontSize: 11,
          fontWeight: 600,
          color: "var(--ct-text-1)",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        Open contest
        <span style={{ fontSize: 12 }}>↗</span>
      </button>
    </div>
  );
}

// ─── Day Cell ─────────────────────────────────────────────────────────────────

function DayCell({
  day,
  year,
  month,
  contests,
  isToday,
  isSelected,
  isCurrentMonth,
  onClick,
}: {
  day: number;
  year: number;
  month: number;
  contests: ContestWithId[];
  isToday: boolean;
  isSelected: boolean;
  isCurrentMonth: boolean;
  onClick: () => void;
}) {
  const now = Date.now();

  const hasOngoing = contests.some(
    (contest) => getStatus(contest, now) === "ongoing",
  );

  const hasUpcoming = contests.some(
    (contest) => getStatus(contest, now) === "upcoming",
  );

  const dotColor = hasOngoing
    ? "var(--success)"
    : hasUpcoming
      ? "var(--warning)"
      : "var(--text-faint)";

  const background = isSelected
    ? "var(--ct-calendar-selected-bg)"
    : isToday
      ? "var(--ct-calendar-today-bg)"
      : "transparent";

  const border = isSelected
    ? "1.5px solid var(--ct-calendar-selected-border)"
    : isToday
      ? "1.5px solid color-mix(in srgb, var(--timeline-accent) 35%, var(--border))"
      : "1.5px solid transparent";

  return (
    <div
      className="ct-day"
      data-selected={isSelected}
      onClick={isCurrentMonth ? onClick : undefined}
      style={{
        minHeight: 64,
        padding: "7px 6px 6px",
        borderRadius: 10,
        cursor: isCurrentMonth ? "pointer" : "default",
        background,
        border,
        opacity: isCurrentMonth ? 1 : 0.3,
        userSelect: "none",
      }}
    >
      {/* Day number */}
      <div
        style={{
          width: 25,
          height: 25,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 5,
          background: isToday
            ? "var(--ct-calendar-today-num)"
            : "transparent",
          fontSize: 12,
          fontWeight: isToday ? 750 : 500,
          color: isToday
            ? "var(--ct-calendar-today-text)"
            : "var(--ct-text-1)",
        }}
      >
        {day}
      </div>

      {/* Contest indicators */}
      {contests.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 3,
          }}
        >
          {contests.length <= 3 ? (
            contests.map((contest, index) => (
              <div
                key={index}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  // Brand colors unchanged.
                  background:
                    contest.platform === "leetcode"
                      ? "#FFA116"
                      : "#1E90FF",
                }}
              />
            ))
          ) : (
            <span
              style={{
                fontSize: 9,
                fontWeight: 750,
                color: "var(--panel)",
                background: dotColor,
                borderRadius: 999,
                padding: "2px 6px",
              }}
            >
              {contests.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Calendar Grid ────────────────────────────────────────────────────────────

function CalendarGrid({
  year,
  month,
  contestsByDate,
  selectedDate,
  onSelectDate,
  filterPlatform,
}: {
  year: number;
  month: number;
  contestsByDate: Record<string, ContestWithId[]>;
  selectedDate: {
    year: number;
    month: number;
    day: number;
  } | null;
  onSelectDate: (
    date: { year: number; month: number; day: number } | null,
  ) => void;
  filterPlatform: Platform;
}) {
  const today = new Date();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: {
    day: number;
    month: number;
    year: number;
    current: boolean;
  }[] = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({
      day: daysInPrev - i,
      month: month === 0 ? 11 : month - 1,
      year: month === 0 ? year - 1 : year,
      current: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      month,
      year,
      current: true,
    });
  }

  const remaining = 42 - cells.length;

  for (let day = 1; day <= remaining; day++) {
    cells.push({
      day,
      month: month === 11 ? 0 : month + 1,
      year: month === 11 ? year + 1 : year,
      current: false,
    });
  }

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div>
      {/* Weekday header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 3,
          marginBottom: 5,
        }}
      >
        {weekdays.map((day) => (
          <div
            key={day}
            style={{
              fontSize: 9,
              fontWeight: 750,
              textAlign: "center",
              color: "var(--ct-text-3)",
              padding: "4px 0",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
            }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 3,
        }}
      >
        {cells.map((cell, index) => {
          const key = `${cell.year}-${cell.month}-${cell.day}`;

          const allContests = contestsByDate[key] ?? [];

          const contests =
            filterPlatform === "all"
              ? allContests
              : allContests.filter(
                  (contest) => contest.platform === filterPlatform,
                );

          const isToday =
            cell.current &&
            today.getFullYear() === cell.year &&
            today.getMonth() === cell.month &&
            today.getDate() === cell.day;

          const isSelected =
            !!selectedDate &&
            selectedDate.year === cell.year &&
            selectedDate.month === cell.month &&
            selectedDate.day === cell.day;

          return (
            <DayCell
              key={index}
              day={cell.day}
              month={cell.month}
              year={cell.year}
              contests={contests}
              isToday={isToday}
              isSelected={isSelected}
              isCurrentMonth={cell.current}
              onClick={() => {
                if (isSelected) {
                  onSelectDate(null);
                } else {
                  onSelectDate({
                    year: cell.year,
                    month: cell.month,
                    day: cell.day,
                  });
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Contest Detail Drawer ────────────────────────────────────────────────────

function ContestDrawer({
  selectedDate,
  contests,
  onClose,
  now,
  filterPlatform,
}: {
  selectedDate: {
    year: number;
    month: number;
    day: number;
  };
  contests: ContestWithId[];
  onClose: () => void;
  now: number;
  filterPlatform: Platform;
}) {
  const { day, month, year } = selectedDate;

  const filtered =
    filterPlatform === "all"
      ? contests
      : contests.filter((contest) => contest.platform === filterPlatform);

  const label = new Date(year, month, day).toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div
      className="ct-fadein"
      style={{
        background: "var(--ct-bg-card)",
        border: "1px solid var(--ct-border)",
        borderRadius: 16,
        padding: 20,
        boxShadow: "var(--ct-shadow)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 9,
              color: "var(--ct-text-3)",
              fontWeight: 750,
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 4,
            }}
          >
            Selected date
          </div>

          <div
            style={{
              fontSize: 15,
              fontWeight: 750,
              color: "var(--ct-text-1)",
            }}
          >
            {label}
          </div>

          {filtered.length > 0 && (
            <div
              style={{
                fontSize: 11,
                color: "var(--ct-text-2)",
                marginTop: 3,
              }}
            >
              {filtered.length} contest
              {filtered.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        <button
          className="ct-nav-btn"
          onClick={onClose}
          aria-label="Close"
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            border: "1px solid var(--ct-border)",
            background: "transparent",
            cursor: "pointer",
            fontSize: 17,
            color: "var(--ct-text-2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          ×
        </button>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "34px 0",
            color: "var(--ct-text-3)",
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "var(--ct-bg-card2)",
              border: "1px solid var(--ct-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 10px",
              fontSize: 20,
            }}
          >
            📭
          </div>

          <div style={{ fontSize: 12 }}>
            No contests scheduled
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {filtered.map((contest) => (
            <ContestCard
              key={contest.id}
              contest={contest}
              now={now}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Upcoming Sidebar ─────────────────────────────────────────────────────────

function UpcomingSidebar({
  contests,
  now,
  filterPlatform,
}: {
  contests: ContestWithId[];
  now: number;
  filterPlatform: Platform;
}) {
  const list = useMemo(() => {
  return contests
    .filter((contest) => {
      const startTime = getContestStartTime(contest.startTime);
      const endTime =
        startTime + Number(contest.duration) * 1000;

      const isOngoing =
        now >= startTime && now < endTime;

      const isUpcoming = now < startTime;

      return (
        (isOngoing || isUpcoming) &&
        (filterPlatform === "all" ||
          contest.platform === filterPlatform)
      );
    })
    .sort((a, b) => {
      return (
        getContestStartTime(a.startTime) -
        getContestStartTime(b.startTime)
      );
    })
    .slice(0, 8);
}, [contests, now, filterPlatform]);

//   console.table(
//   contests.map((contest) => ({
//     platform: contest.platform,
//     name: contest.name,
//     rawStartTime: contest.startTime,
//     date: new Date(
//       // normalizeTimestamp(contest.startTime)
//     ).toLocaleString(),
//   }))
// );

  return (
    <div
      style={{
        background: "var(--ct-bg-card)",
        border: "1px solid var(--ct-border)",
        borderRadius: 16,
        padding: 18,
        boxShadow: "var(--ct-shadow)",
      }}
    >
      
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <span
          className="ct-pulse"
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "var(--timeline-accent)",
            display: "inline-block",
          }}
        />

        <span
          style={{
            fontSize: 13,
            fontWeight: 750,
            color: "var(--ct-text-1)",
          }}
        >
          Active & Upcoming
        </span>

        {list.length > 0 && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10,
              fontWeight: 750,
              background: "var(--ct-bg-card2)",
              color: "var(--ct-text-2)",
              border: "1px solid var(--ct-border)",
              borderRadius: 999,
              padding: "2px 8px",
            }}
          >
            {list.length}
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "22px 0",
            color: "var(--ct-text-3)",
            fontSize: 12,
          }}
        >
          No upcoming contests
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {list.map((contest) => {
            const status = getStatus(contest, now);
            const isOngoing = status === "ongoing";

            const end =
              new Date(contest.startTime).getTime() +
              contest.duration * 1000;

            const reference = isOngoing
              ? end
              : new Date(contest.startTime).getTime();

            const countdownColor = isOngoing
              ? "var(--success)"
              : "var(--warning)";

            // Platform backgrounds remain platform-specific.
            // const iconBackground =
            //   contest.platform === "leetcode"
            //     ? "var(--ct-lc-icon-bg)"
            //     : "var(--ct-cf-icon-bg)";
            const platformContestBorderColor =
              contest.platform === "leetcode"
                ? "var(--lc)"
                : "var(--cf)";

            return (
              <div
                key={contest.id}
                className={`ct-sidebar-row border border-transparent ${contest.platform == "leetcode" ? "hover:border-[var(--lc)]" : "hover:border-[var(--cf)]"}`}
                onClick={() =>
                  window.open(contest.url, "_blank")
                }
                style={{
                  padding: "9px 10px",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  
                  // border : platformContestBorderColor
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    // background: iconBackground,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    // border: "1px solid var(--ct-border)",
                  }}
                >
                  <PlatformIcon
                    platform={contest.platform}
                    size={15}
                  />
                </div>

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 650,
                      color: "var(--ct-text-1)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {contest.name}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      marginTop: 3,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        color: "var(--ct-text-3)",
                      }}
                    >
                      {fmtDate(contest.startTime)}
                    </span>

                    <span
                      style={{
                        fontSize: 9,
                        color: "var(--ct-text-3)",
                      }}
                    >
                      ·
                    </span>

                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 650,
                        color: countdownColor,
                      }}
                    >
                      {isOngoing ? "Ends" : "Starts"} in{" "}
                      {fmtCountdown(reference - now)}
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    fontSize: 12,
                    color: "var(--ct-text-3)",
                    flexShrink: 0,
                    transition: "color 150ms ease",
                  }}
                >
                  ↗
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Legend ───────────────────────────────────────────────────────────────────

function Legend() {
  const items = [
    {
      color: "#FFA116",
      label: "LeetCode",
    },
    {
      color: "#1E90FF",
      label: "Codeforces",
    },
    {
      color: "var(--success)",
      label: "Ongoing",
      pulse: true,
    },
    {
      color: "var(--warning)",
      label: "Upcoming",
    },
    {
      color: "var(--text-faint)",
      label: "Completed",
    },
  ];

  return (
    <div
      style={{
        background: "var(--ct-bg-card)",
        border: "1px solid var(--ct-border)",
        borderRadius: 14,
        padding: "14px 16px",
        boxShadow: "var(--ct-shadow)",
      }}
    >
      <div
        style={{
          fontSize: 9,
          fontWeight: 750,
          color: "var(--ct-text-3)",
          marginBottom: 11,
          textTransform: "uppercase",
          letterSpacing: "0.07em",
        }}
      >
        Legend
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {items.map(({ color, label, pulse }) => (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              fontSize: 11,
              color: "var(--ct-text-2)",
            }}
          >
            <span
              className={pulse ? "ct-pulse" : ""}
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: color,
                display: "inline-block",
                flexShrink: 0,
              }}
            />

            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Platform Filter ──────────────────────────────────────────────────────────

function PlatformFilter({
  value,
  onChange,
}: {
  value: Platform;
  onChange: (value: Platform) => void;
}) {
  const options: {
    value: Platform;
    label: string;
    icon?: React.ReactNode;
  }[] = [
    {
      value: "all",
      label: "All",
    },
    {
      value: "leetcode",
      label: "LeetCode",
      icon: <LCIcon size={13} />,
    },
    {
      value: "codeforces",
      label: "Codeforces",
      icon: <CFIcon size={13} />,
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        gap: 6,
        flexWrap: "wrap",
      }}
    >
      {options.map((option) => {
        const active = value === option.value;

        return (
          <button
            key={option.value}
            className={`ct-filter-btn border border-[var(--ct-border)] ${option.value == "leetcode" && "hover:border-[var(--lc)]"} ${option.value == "codeforces" && "hover:border-[var(--cf)]"} ${option.value == "all" && "hover:border-[ var(--ct-border-hover)]"}`}
            data-active={active}
            onClick={() => onChange(option.value)}
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 650,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              background: active
                ? "var(--ct-filter-active-bg)"
                : "transparent",
              color: active
                ? "var(--ct-filter-active-text)"
                : "var(--ct-text-2)",
              // border: active
              //   ? "1px solid var(--ct-filter-active-border)"
              //   : "1px solid var(--ct-border)",
            }}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ContestTracker({
  contests: rawContests,
}: ContestTrackerProps) {
  const contests = useMemo<ContestWithId[]>(
    () =>
      rawContests.map((contest, index) => ({
        ...contest,
        id: `${contest.platform}-${contest.startTime}-${index}`,
      })),
    [rawContests],
  );

  const [now, setNow] = useState(Date.now());

  const [viewYear, setViewYear] = useState(
    () => new Date().getFullYear(),
  );

  const [viewMonth, setViewMonth] = useState(
    () => new Date().getMonth(),
  );

  const [selectedDate, setSelectedDate] = useState<{
    year: number;
    month: number;
    day: number;
  } | null>(null);

  const [filterPlatform, setFilterPlatform] =
    useState<Platform>("all");

  const [mobileTab, setMobileTab] = useState<
    "calendar" | "upcoming"
  >("calendar");

  // Live timer
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const contestsByDate = useMemo(
    () => groupByDate(contests),
    [contests],
  );

  const selectedContests = useMemo(() => {
    if (!selectedDate) return [];

    return (
      contestsByDate[
        `${selectedDate.year}-${selectedDate.month}-${selectedDate.day}`
      ] ?? []
    );
  }, [selectedDate, contestsByDate]);

  const prevMonth = useCallback(() => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((year) => year - 1);
    } else {
      setViewMonth((month) => month - 1);
    }
  }, [viewMonth]);

  const nextMonth = useCallback(() => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((year) => year + 1);
    } else {
      setViewMonth((month) => month + 1);
    }
  }, [viewMonth]);

  const goToday = useCallback(() => {
    const today = new Date();

    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  }, []);

  const monthLabel = new Date(
    viewYear,
    viewMonth,
  ).toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

  const navButtonStyle: React.CSSProperties = {
    width: 32,
    height: 32,
    borderRadius: 8,
    border: "1px solid var(--ct-border)",
    background: "transparent",
    cursor: "pointer",
    fontSize: 16,
    color: "var(--ct-text-1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "var(--ct-shadow)",
  };

  return (
    <>
      <style>{THEME_STYLE}</style>

      <div
        className="ct-root"
        style={{
          minHeight: "100vh",
          background: "var(--ct-bg-page)",
          color: "var(--ct-text-1)",
          transition: "background-color 250ms ease",
          fontFamily:
            "'Geist', 'DM Sans', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "24px 16px",
          }}
        >
          {/* ── Header ───────────────────────────────────────────────────── */}

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 22,
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <span className="font-mono" style={{
                  fontSize: 15,
                  fontWeight: 750,
                  color: "var(--text-faint)",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  marginBottom: 5,
                }}>O&#40;</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 750,
                  color: "var(--timeline-accent)",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  marginBottom: 5,
                }}
              >
                Competition
              </span>
               <span className="font-mono" style={{
                  fontSize: 15,
                  fontWeight: 750,
                  color: "var(--text-faint)",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  marginBottom: 5,
                }}>&#41;</span>

              <h1
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: "var(--ct-text-1)",
                  margin: 0,
                  marginBottom: 4,
                  letterSpacing: "-0.025em",
                }}
              >
                Contest Tracker
              </h1>

              <p
                style={{
                  fontSize: 12,
                  color: "var(--ct-text-2)",
                  margin: 0,
                }}
              >
                LeetCode &amp; Codeforces · Live countdowns
              </p>
            </div>
          </div>

          {/* ── Controls ──────────────────────────────────────────────────── */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 18,
            }}
          >
            {/* Month navigation */}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <button
                className="ct-nav-btn"
                onClick={prevMonth}
                aria-label="Previous month"
                style={navButtonStyle}
              >
                ‹
              </button>

              <span
                style={{
                  fontSize: 14,
                  fontWeight: 750,
                  color: "var(--ct-text-1)",
                  minWidth: 148,
                  textAlign: "center",
                }}
              >
                {monthLabel}
              </span>

              <button
                className="ct-nav-btn"
                onClick={nextMonth}
                aria-label="Next month"
                style={navButtonStyle}
              >
                ›
              </button>

              <button
                className="ct-nav-btn"
                onClick={goToday}
                style={{
                  ...navButtonStyle,
                  width: "auto",
                  padding: "0 12px",
                  fontSize: 11,
                  fontWeight: 650,
                  color: "var(--ct-text-2)",
                }}
              >
                Today
              </button>
            </div>

            <PlatformFilter
              value={filterPlatform}
              onChange={setFilterPlatform}
            />
          </div>

          {/* ── Mobile tabs ───────────────────────────────────────────────── */}

          <div
            className="ct-mobile-tabs"
            style={{
              gap: 4,
              marginBottom: 14,
              background: "var(--ct-bg-card2)",
              borderRadius: 12,
              padding: 4,
              border: "1px solid var(--ct-border)",
            }}
          >
            {(["calendar", "upcoming"] as const).map(
              (tab) => {
                const active = mobileTab === tab;

                return (
                  <button
                    key={tab}
                    onClick={() => setMobileTab(tab)}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: 9,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 650,
                      background: active
                        ? "var(--ct-bg-card)"
                        : "transparent",
                      color: active
                        ? "var(--ct-text-1)"
                        : "var(--ct-text-2)",
                      transition:
                        "background-color 150ms ease, color 150ms ease, box-shadow 150ms ease",
                      boxShadow: active
                        ? "var(--ct-shadow)"
                        : "none",
                    }}
                  >
                    {tab === "calendar"
                      ? "📅 Calendar"
                      : "⚡ Upcoming"}
                  </button>
                );
              },
            )}
          </div>

          {/* ── Main layout ───────────────────────────────────────────────── */}

          <div
            className="ct-layout"
            style={{
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
            }}
          >
            {/* Calendar */}

            <div
              className="ct-cal-col"
              data-hidden={
                mobileTab !== "calendar"
                  ? "true"
                  : "false"
              }
              style={{
                flex: 1,
                minWidth: 0,
              }}
            >
              {/* Calendar card */}

              <div
                style={{
                  background: "var(--ct-bg-card)",
                  border: "1px solid var(--ct-border)",
                  borderRadius: 16,
                  padding: 18,
                  marginBottom: 14,
                  boxShadow: "var(--ct-shadow)",
                }}
              >
                <CalendarGrid
                  year={viewYear}
                  month={viewMonth}
                  contestsByDate={contestsByDate}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  filterPlatform={filterPlatform}
                />
              </div>

              {/* Detail panel */}

              {selectedDate && (
                <ContestDrawer
                  selectedDate={selectedDate}
                  contests={selectedContests}
                  onClose={() => setSelectedDate(null)}
                  now={now}
                  filterPlatform={filterPlatform}
                />
              )}
            </div>

            {/* Sidebar */}

            <div
              className="ct-sidebar"
              data-hidden={
                mobileTab !== "upcoming"
                  ? "true"
                  : "false"
              }
              style={{
                width: 294,
                flexShrink: 0,
                position: "sticky",
                top: 20,
                flexDirection: "column",
                gap: 12,
              }}
            >
              <UpcomingSidebar
                contests={contests}
                now={now}
                filterPlatform={filterPlatform}
              />

              <Legend />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}