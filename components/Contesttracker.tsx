"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Contest = {
  platform: "leetcode" | "codeforces";
  name: string;
  startTime: number; // unix ms
  duration: number;  // seconds
  url: string;
};

type ContestWithId = Contest & { id: string };
type Status = "ongoing" | "upcoming" | "completed";
type Platform = "all" | "leetcode" | "codeforces";

interface ContestTrackerProps {
  contests: Contest[];
}

// ─── Theme tokens (maps to your existing CSS variables) ───────────────────────
// Light  → --ct-bg-page: #f8f9fb, --ct-bg-card: #fff, etc.
// Dark   → overridden by [data-theme="dark"] or .dark on :root
// These are self-contained; swap with your own system if you prefer.

const THEME_STYLE = `
  .ct-root {
    --ct-bg-page: #f8f9fb;
    --ct-bg-card: #ffffff;
    --ct-bg-card2: #f3f4f6;
    --ct-bg-hover: #f1f5f9;
    --ct-bg-sel: #eff6ff;
    --ct-bg-today: #eff6ff;
    --ct-bg-today-num: #dbeafe;
    --ct-border: rgba(0,0,0,0.09);
    --ct-border-sel: #93c5fd;
    --ct-border-today: #bfdbfe;
    --ct-text-1: #0f172a;
    --ct-text-2: #64748b;
    --ct-text-3: #94a3b8;
    --ct-text-today: #1d4ed8;
    --ct-badge-on-bg: #dcfce7; --ct-badge-on-c: #166534;
    --ct-badge-up-bg: #dbeafe; --ct-badge-up-c: #1e40af;
    --ct-badge-done-bg: #f1f5f9; --ct-badge-done-c: #64748b;
    --ct-cd-on-bg: #dcfce7; --ct-cd-on-c: #15803d;
    --ct-cd-up-bg: #dbeafe; --ct-cd-up-c: #1d4ed8;
    --ct-toggle-track: #e2e8f0;
    --ct-toggle-thumb: #fff;
    --ct-shadow: 0 1px 3px rgba(0,0,0,0.07),0 1px 2px rgba(0,0,0,0.04);
    --ct-shadow-card: 0 4px 12px rgba(0,0,0,0.07);
    --ct-lc-icon-bg: #fff7ed;
    --ct-cf-icon-bg: #eff6ff;
    --ct-filter-active-bg: #eff6ff;
    --ct-filter-active-c: #1d4ed8;
    --ct-filter-active-border: #93c5fd;
  }

  /* Dark mode — works with data-theme="dark" on any ancestor OR .dark on :root */
  [data-theme="dark"] .ct-root,
  .dark .ct-root,
  .ct-root[data-theme="dark"] {
    --ct-bg-page: #0d1117;
    --ct-bg-card: #161b22;
    --ct-bg-card2: #1c2128;
    --ct-bg-hover: #1c2128;
    --ct-bg-sel: #1a2744;
    --ct-bg-today: #1a2744;
    --ct-bg-today-num: #1e3a6e;
    --ct-border: rgba(255,255,255,0.08);
    --ct-border-sel: #3b82f6;
    --ct-border-today: #2563eb;
    --ct-text-1: #e2e8f0;
    --ct-text-2: #94a3b8;
    --ct-text-3: #475569;
    --ct-text-today: #60a5fa;
    --ct-badge-on-bg: #14291f; --ct-badge-on-c: #4ade80;
    --ct-badge-up-bg: #1a2744; --ct-badge-up-c: #60a5fa;
    --ct-badge-done-bg: #1c2128; --ct-badge-done-c: #64748b;
    --ct-cd-on-bg: #14291f; --ct-cd-on-c: #4ade80;
    --ct-cd-up-bg: #1a2744; --ct-cd-up-c: #60a5fa;
    --ct-toggle-track: #3b82f6;
    --ct-toggle-thumb: #fff;
    --ct-shadow: 0 1px 3px rgba(0,0,0,0.35);
    --ct-shadow-card: 0 4px 12px rgba(0,0,0,0.35);
    --ct-lc-icon-bg: #2a1f0a;
    --ct-cf-icon-bg: #0d1f35;
    --ct-filter-active-bg: #1a2744;
    --ct-filter-active-c: #60a5fa;
    --ct-filter-active-border: #3b82f6;
  }

  @keyframes ct-pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes ct-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }

  .ct-pulse { animation: ct-pulse 1.6s ease-in-out infinite; }
  .ct-fadein { animation: ct-fadein .22s ease; }

  .ct-day:hover { background: var(--ct-bg-hover) !important; }
  .ct-nav-btn:hover { background: var(--ct-bg-hover) !important; }
  .ct-filter-btn:hover { background: var(--ct-bg-hover) !important; }
  .ct-sidebar-row:hover { background: var(--ct-bg-hover) !important; }
  .ct-card:hover { border-color: var(--ct-border-sel) !important; transform: translateY(-1px); box-shadow: var(--ct-shadow-card) !important; }
  .ct-open-btn:hover { background: var(--ct-bg-hover) !important; }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .ct-layout { flex-direction: column !important; }
    .ct-sidebar { width: 100% !important; position: static !important; }
    .ct-mobile-tabs { display: flex !important; }
    .ct-cal-col[data-hidden="true"] { display: none !important; }
    .ct-sidebar[data-hidden="true"] { display: none !important; }
  }
  @media (min-width: 769px) {
    .ct-mobile-tabs { display: none !important; }
    .ct-cal-col { display: block !important; }
    .ct-sidebar { display: flex !important; }
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStatus(c: ContestWithId, now: number): Status {
    // console.log("StartTime : "+now)
  const end = new Date(c.startTime).getTime() + c.duration * 1000;
  if (now < new Date(c.startTime).getTime()) return "upcoming";
  if (now <= end) return "ongoing";
  return "completed";
}

function fmtDuration(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  if (!h) return `${m}m`;
  if (!m) return `${h}h`;
  return `${h}h ${m}m`;
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString([], { day: "numeric", month: "short" });
}

function fmtCountdown(ms: number): string {
    // console.log("Ms :"+ms)
  if (ms <= 0) return "now";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600),
    m = Math.floor((s % 3600) / 60), sec = s % 60;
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
  contests.forEach((c) => {
    const k = toDateKey(new Date(c.startTime).getTime());
    (map[k] = map[k] ?? []).push(c);
  });
  return map;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function LCIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0z" fill="#FFA116" />
      <path d="M18.952 16.093a1.378 1.378 0 0 0 0 1.951l1.363 1.364a1.378 1.378 0 0 0 1.951-1.951l-1.363-1.364a1.378 1.378 0 0 0-1.951 0z" fill="#B3B3B3" />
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

function PlatformIcon({ platform, size = 16 }: { platform: string; size?: number }) {
  return platform === "leetcode" ? <LCIcon size={size} /> : <CFIcon size={size} />;
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Status }) {
  const dot =
    status === "ongoing" ? "#16a34a" :
    status === "upcoming" ? "#2563eb" : "var(--ct-text-3)";

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "2px 9px", borderRadius: 99,
      background: `var(--ct-badge-${status === "ongoing" ? "on" : status === "upcoming" ? "up" : "done"}-bg)`,
      color: `var(--ct-badge-${status === "ongoing" ? "on" : status === "upcoming" ? "up" : "done"}-c)`,
      fontSize: 11, fontWeight: 700, whiteSpace: "nowrap",
    }}>
      <span
        style={{ width: 5, height: 5, borderRadius: "50%", background: dot, flexShrink: 0 }}
        className={status === "ongoing" ? "ct-pulse" : ""}
      />
      {status === "ongoing" ? "Ongoing" : status === "upcoming" ? "Upcoming" : "Completed"}
    </span>
  );
}

// ─── Contest Card ─────────────────────────────────────────────────────────────

function ContestCard({ contest, now }: { contest: ContestWithId; now: number }) {
  const status = getStatus(contest, now);
  const end = new Date(contest.startTime).getTime()+ contest.duration * 1000;
  const accentColor = contest.platform === "leetcode" ? "#FFA116" : "#1E90FF";

  return (
    <div
      className="ct-card"
      onClick={() => window.open(contest.url, "_blank")}
      style={{
        background: "var(--ct-bg-card2)",
        border: "1px solid var(--ct-border)",
        borderRadius: 12,
        padding: "14px 14px 14px 18px",
        cursor: "pointer",
        transition: "border-color 0.15s, transform 0.12s, box-shadow 0.15s",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* accent bar */}
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
        background: accentColor, borderRadius: "12px 0 0 12px",
      }} />

      {/* header row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
          <PlatformIcon platform={contest.platform} size={15} />
          <span style={{
            fontSize: 13, fontWeight: 600, color: "var(--ct-text-1)", lineHeight: 1.35,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {contest.name}
          </span>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* time row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "2px 0", fontSize: 12 }}>
        {[
          { label: "Start", val: fmtTime(contest.startTime) },
          { label: "End", val: fmtTime(end) },
          { label: "Duration", val: fmtDuration(contest.duration) },
        ].map(({ label, val }) => (
          <div key={label}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "var(--ct-text-3)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>{label}</div>
            <div style={{ color: "var(--ct-text-2)", fontWeight: 500 }}>{val}</div>
          </div>
        ))}
      </div>

      {/* countdown pill */}
      {status === "ongoing" && (
        <div style={{ marginTop: 10, padding: "5px 10px", background: "var(--ct-cd-on-bg)", borderRadius: 8, fontSize: 12, color: "var(--ct-cd-on-c)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span className="ct-pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ct-cd-on-c)", display: "inline-block" }} />
          Ends in {fmtCountdown(end - now)}
        </div>
      )}
      {status === "upcoming" && (
        <div style={{ marginTop: 10, padding: "5px 10px", background: "var(--ct-cd-up-bg)", borderRadius: 8, fontSize: 12, color: "var(--ct-cd-up-c)", fontWeight: 600 }}>
          Starts in {fmtCountdown(new Date(contest.startTime).getTime() - now)}
        </div>
      )}

      <button
        className="ct-open-btn"
        onClick={(e) => { e.stopPropagation(); window.open(contest.url, "_blank"); }}
        style={{
          marginTop: 12, padding: "5px 14px",
          background: "transparent",
          border: "1px solid var(--ct-border)",
          borderRadius: 8, fontSize: 12, fontWeight: 500,
          color: "var(--ct-text-1)", cursor: "pointer",
          display: "inline-flex", alignItems: "center", gap: 5,
          transition: "background 0.12s",
        }}
      >
        Open contest ↗
      </button>
    </div>
  );
}

// ─── Day Cell ─────────────────────────────────────────────────────────────────

function DayCell({
  day, year, month, contests, isToday, isSelected, isCurrentMonth, onClick,
}: {
  day: number; year: number; month: number; contests: ContestWithId[];
  isToday: boolean; isSelected: boolean; isCurrentMonth: boolean;
  onClick: () => void;
}) {
  const now = Date.now();
  const hasOngoing = contests.some((c) => getStatus(c, now) === "ongoing");
  const hasUpcoming = contests.some((c) => getStatus(c, now) === "upcoming");
  const dotColor = hasOngoing ? "#16a34a" : hasUpcoming ? "#2563eb" : "#9ca3af";

  // Compute background and border from state (not hover — hover handled via CSS class)
  const bg = isSelected ? "var(--ct-bg-sel)" : isToday ? "var(--ct-bg-today)" : "transparent";
  const border = isSelected
    ? "1.5px solid var(--ct-border-sel)"
    : isToday
    ? "1.5px solid var(--ct-border-today)"
    : "1.5px solid transparent";

  return (
    <div
      className="ct-day"
      onClick={isCurrentMonth ? onClick : undefined}
      style={{
        minHeight: 60,
        padding: "7px 5px 5px",
        borderRadius: 10,
        cursor: isCurrentMonth ? "pointer" : "default",
        background: bg,
        border,
        opacity: isCurrentMonth ? 1 : 0.28,
        transition: "background 0.12s, border-color 0.12s",
        userSelect: "none",
      }}
    >
      {/* Day number */}
      <div style={{
        width: 24, height: 24, borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 4,
        background: isToday ? "var(--ct-bg-today-num)" : "transparent",
        fontSize: 13,
        fontWeight: isToday ? 700 : 400,
        color: isToday ? "var(--ct-text-today)" : "var(--ct-text-1)",
      }}>
        {day}
      </div>

      {/* Dots / count badge */}
      {contests.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {contests.length <= 3
            ? contests.map((c, i) => (
                <div
                  key={i}
                  style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: c.platform === "leetcode" ? "#FFA116" : "#1E90FF",
                  }}
                />
              ))
            : (
              <span style={{
                fontSize: 10, fontWeight: 700, color: "#fff",
                background: dotColor, borderRadius: 99, padding: "1px 5px",
              }}>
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
  year, month, contestsByDate, selectedDate, onSelectDate, filterPlatform,
}: {
  year: number; month: number;
  contestsByDate: Record<string, ContestWithId[]>;
  selectedDate: { year: number; month: number; day: number } | null;
  onSelectDate: (d: { year: number; month: number; day: number } | null) => void;
  filterPlatform: Platform;
}) {
  const todayObj = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: { day: number; month: number; year: number; current: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--)
    cells.push({ day: daysInPrev - i, month: month === 0 ? 11 : month - 1, year: month === 0 ? year - 1 : year, current: false });
  for (let d = 1; d <= daysInMonth; d++)
    cells.push({ day: d, month, year, current: true });
  const rem = 42 - cells.length;
  for (let d = 1; d <= rem; d++)
    cells.push({ day: d, month: month === 11 ? 0 : month + 1, year: month === 11 ? year + 1 : year, current: false });

  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div>
      {/* Weekday headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 2, marginBottom: 4 }}>
        {WEEKDAYS.map((d) => (
          <div key={d} style={{
            fontSize: 10, fontWeight: 700, textAlign: "center",
            color: "var(--ct-text-3)", padding: "4px 0",
            textTransform: "uppercase", letterSpacing: "0.06em",
          }}>{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 2 }}>
        {cells.map((cell, i) => {
          const key = `${cell.year}-${cell.month}-${cell.day}`;
          const allContests = contestsByDate[key] ?? [];
          const contests = filterPlatform === "all"
            ? allContests
            : allContests.filter((c) => c.platform === filterPlatform);

          const isToday =
            cell.current &&
            todayObj.getFullYear() === cell.year &&
            todayObj.getMonth() === cell.month &&
            todayObj.getDate() === cell.day;

          const isSelected =
            !!selectedDate &&
            selectedDate.year === cell.year &&
            selectedDate.month === cell.month &&
            selectedDate.day === cell.day;

          return (
            <DayCell
              key={i}
              day={cell.day}
              month={cell.month}
              year={cell.year}
              contests={contests}
              isToday={isToday}
              isSelected={isSelected}
              isCurrentMonth={cell.current}
              onClick={() => {
                if (isSelected) onSelectDate(null);
                else onSelectDate({ year: cell.year, month: cell.month, day: cell.day });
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
  selectedDate, contests, onClose, now, filterPlatform,
}: {
  selectedDate: { year: number; month: number; day: number };
  contests: ContestWithId[];
  onClose: () => void;
  now: number;
  filterPlatform: Platform;
}) {
  const { day, month, year } = selectedDate;
  const filtered = filterPlatform === "all" ? contests : contests.filter((c) => c.platform === filterPlatform);
  const label = new Date(year, month, day).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  return (
    <div
      className="ct-fadein dark:bg-zinc-900"
      style={{
        // background: "var(--ct-bg-card)",
        border: "1px solid var(--ct-border)",
        borderRadius: 16,
        padding: 20,
        boxShadow: "var(--ct-shadow)",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 10, color: "var(--ct-text-3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>
            Selected date
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--ct-text-1)" }}>{label}</div>
          {filtered.length > 0 && (
            <div style={{ fontSize: 12, color: "var(--ct-text-2)", marginTop: 2 }}>
              {filtered.length} contest{filtered.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
        <button
          className="ct-nav-btn"
          onClick={onClose}
          style={{
            width: 30, height: 30, borderRadius: 8,
            border: "1px solid var(--ct-border)",
            background: "transparent", cursor: "pointer",
            fontSize: 17, color: "var(--ct-text-2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "background 0.12s", flexShrink: 0,
          }}
        >×</button>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "32px 0", color: "var(--ct-text-3)" }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
          <div style={{ fontSize: 13 }}>No contests scheduled</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((c) => <ContestCard key={c.id} contest={c} now={now} />)}
        </div>
      )}
    </div>
  );
}

// ─── Upcoming Sidebar ─────────────────────────────────────────────────────────

function UpcomingSidebar({ contests, now, filterPlatform }: { contests: ContestWithId[]; now: number; filterPlatform: Platform }) {
  const list = useMemo(() =>
    contests
      .filter((c) => {
        const s = getStatus(c, now);
        return (s === "upcoming" || s === "ongoing") &&
          (filterPlatform === "all" || c.platform === filterPlatform);
      })
      .sort((a, b) => a.startTime - b.startTime)
      .slice(0, 8),
    [contests, now, filterPlatform]
  );
//   console.log("Noww : " )

  return (
    <div
    className="dark:bg-zinc-900"
     style={{
    //   background: "var(--ct-bg-card)",
      border: "1px solid var(--ct-border)",
      borderRadius: 16, padding: 18,
      boxShadow: "var(--ct-shadow)",
    }}>
      {/* Title */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <span className="ct-pulse" style={{ width: 7, height: 7, borderRadius: "50%", background: "#2563eb", display: "inline-block" }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ct-text-1)" }}>Active & Upcoming</span>
        {list.length > 0 && (
          <span style={{
            marginLeft: "auto", fontSize: 10, fontWeight: 700,
            background: "var(--ct-badge-up-bg)", color: "var(--ct-badge-up-c)",
            borderRadius: 99, padding: "2px 8px",
          }}>
            {list.length}
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <div style={{ textAlign: "center", padding: "20px 0", color: "var(--ct-text-3)", fontSize: 12 }}>
          No upcoming contests
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {list.map((c) => {
            const s = getStatus(c, now);
            const isOngoing = s === "ongoing";
            const end = new Date(c.startTime).getTime() + c.duration * 1000;
            const ref = isOngoing ? end : new Date(c.startTime).getTime();
            const cdColor = isOngoing ? "var(--ct-badge-on-c)" : "var(--ct-badge-up-c)";
            const iconBg = c.platform === "leetcode" ? "var(--ct-lc-icon-bg)" : "var(--ct-cf-icon-bg)";

            return (
              <div
                key={c.id}
                className="ct-sidebar-row"
                onClick={() => window.open(c.url, "_blank")}
                style={{
                  padding: "9px 10px", borderRadius: 10,
                  display: "flex", alignItems: "center", gap: 10,
                  cursor: "pointer", transition: "background 0.12s",
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: iconBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <PlatformIcon platform={c.platform} size={15} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600, color: "var(--ct-text-1)",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {c.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                    <span className="text-gray-400" style={{ fontSize: 10 }} suppressHydrationWarning>{fmtDate(c.startTime)}</span>
                    <span className="text-gray-400" style={{ fontSize: 9}}>·</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: cdColor }}>
                      {isOngoing ? "Ends" : "Starts"} in {fmtCountdown(ref - now)}
                    </span>
                  </div>
                </div>
                <span style={{ fontSize: 11, color: "var(--ct-text-3)", flexShrink: 0 }}>↗</span>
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
    { color: "#FFA116", label: "LeetCode" },
    { color: "#1E90FF", label: "Codeforces" },
    { color: "#16a34a", label: "Ongoing", pulse: true },
    { color: "#2563eb", label: "Upcoming" },
    { color: "#9ca3af", label: "Completed" },
  ];
  return (
    <div
    className="dark:bg-zinc-900"
     style={{
    //   background: "var(--ct-bg-card)", 
      border: "1px solid var(--ct-border)",
      borderRadius: 12, padding: "14px 16px", boxShadow: "var(--ct-shadow)",
    }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: "var(--ct-text-3)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Legend</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {items.map(({ color, label, pulse }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12, color: "var(--ct-text-2)" }}>
            <span
              className={pulse ? "ct-pulse" : ""}
              style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }}
            />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Platform Filter ──────────────────────────────────────────────────────────

function PlatformFilter({ value, onChange }: { value: Platform; onChange: (v: Platform) => void }) {
  const opts: { value: Platform; label: string; icon?: React.ReactNode }[] = [
    { value: "all", label: "All" },
    { value: "leetcode", label: "LeetCode", icon: <LCIcon size={13} /> },
    { value: "codeforces", label: "Codeforces", icon: <CFIcon size={13} /> },
  ];
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {opts.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            className="ct-filter-btn"
            onClick={() => onChange(o.value)}
            style={{
              padding: "5px 12px", borderRadius: 99,
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              display: "inline-flex", alignItems: "center", gap: 5,
              transition: "all 0.12s",
              background: active ? "var(--ct-filter-active-bg)" : "transparent",
              color: active ? "var(--ct-filter-active-c)" : "var(--ct-text-2)",
              border: active
                ? "1.5px solid var(--ct-filter-active-border)"
                : "1px solid var(--ct-border)",
            }}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}



// ─── Main Component ───────────────────────────────────────────────────────────

export default function ContestTracker({ contests: rawContests }: ContestTrackerProps) {
  // Normalise: add a stable id
  const contests = useMemo<ContestWithId[]>(
    () => rawContests.map((c, i) => ({ ...c, id: `${c.platform}-${c.startTime}-${i}` })),
    [rawContests],
  );

  const [now, setNow] = useState(Date.now());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState<{ year: number; month: number; day: number } | null>(null);
  const [filterPlatform, setFilterPlatform] = useState<Platform>("all");
  const [mobileTab, setMobileTab] = useState<"calendar" | "upcoming">("calendar");
//   const [isDark, setIsDark] = useState(false);

  // Live timer
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const contestsByDate = useMemo(() => groupByDate(contests), [contests]);

  const selectedContests = useMemo(() => {
    if (!selectedDate) return [];
    return contestsByDate[`${selectedDate.year}-${selectedDate.month}-${selectedDate.day}`] ?? [];
  }, [selectedDate, contestsByDate]);

  const prevMonth = useCallback(() => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }, [viewMonth]);

  const nextMonth = useCallback(() => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }, [viewMonth]);

  const goToday = useCallback(() => {
    setViewYear(new Date().getFullYear());
    setViewMonth(new Date().getMonth());
  }, []);

  const monthLabel = new Date(viewYear, viewMonth).toLocaleDateString([], { month: "long", year: "numeric" });

  // Nav button shared style
  const navBtn: React.CSSProperties = {
    width: 32, height: 32, borderRadius: 8,
    border: "1px solid var(--ct-border)",
    background: "transparent", cursor: "pointer",
    fontSize: 16, color: "var(--ct-text-1)",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "background 0.12s",
    boxShadow: "var(--ct-shadow)",
  };

  return (
    <>
      <style>{THEME_STYLE}</style>

      <div
        className="ct-root dark:bg-zinc-950 "
        // data-theme={isDark ? "dark" : "light"}
        style={{
        //   background: "var(--ct-bg-page)",
          minHeight: "100vh",
          transition: "background 0.25s",
          fontFamily: "'Geist', 'DM Sans', system-ui, sans-serif",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

          {/* ── Header ── */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--ct-text-1)", margin: 0, marginBottom: 3, letterSpacing: "-0.02em" }}>
                Contest Tracker
              </h1>
              <p style={{ fontSize: 13, color: "var(--ct-text-2)", margin: 0 }}>
                LeetCode &amp; Codeforces · Live countdowns
              </p>
            </div>
            {/* <ThemeToggle isDark={isDark} onToggle={() => setIsDark((d) => !d)} /> */}
          </div>

          {/* ── Controls ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
            {/* Month navigation */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button className="ct-nav-btn" onClick={prevMonth} style={navBtn}>‹</button>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--ct-text-1)", minWidth: 148, textAlign: "center" }}>
                {monthLabel}
              </span>
              <button className="ct-nav-btn" onClick={nextMonth} style={navBtn}>›</button>
              <button
                className="ct-nav-btn"
                onClick={goToday}
                style={{ ...navBtn, width: "auto", padding: "0 12px", fontSize: 12, fontWeight: 600, color: "var(--ct-text-2)" }}
              >
                Today
              </button>
            </div>
            <PlatformFilter value={filterPlatform} onChange={setFilterPlatform} />
          </div>

          {/* ── Mobile tabs ── */}
          <div
            className="ct-mobile-tabs"
            style={{
              gap: 4, marginBottom: 14,
              background: "var(--ct-bg-card2)",
              borderRadius: 12, padding: 4,
              border: "1px solid var(--ct-border)",
            }}
          >
            {(["calendar", "upcoming"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setMobileTab(tab)}
                style={{
                  flex: 1, padding: "8px",
                  borderRadius: 9, border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 600,
                  background: mobileTab === tab ? "var(--ct-bg-card)" : "transparent",
                  color: mobileTab === tab ? "var(--ct-text-1)" : "var(--ct-text-2)",
                  transition: "all 0.15s",
                  boxShadow: mobileTab === tab ? "var(--ct-shadow)" : "none",
                }}
              >
                {tab === "calendar" ? "📅 Calendar" : "⚡ Upcoming"}
              </button>
            ))}
          </div>

          {/* ── Main layout ── */}
          <div className="ct-layout" style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>

            {/* Calendar column */}
            <div
              className="ct-cal-col "
              data-hidden={mobileTab !== "calendar" ? "true" : "false"}
              style={{ flex: 1, minWidth: 0 }}
            >
              {/* Calendar card */}
              <div 
              className="dark:bg-zinc-900"
              style={{
                // background: "var(--ct-bg-card)",
                border: "1px solid var(--ct-border)",
                borderRadius: 16, padding: 18,
                marginBottom: 14,
                boxShadow: "var(--ct-shadow)",
              }}>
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
              data-hidden={mobileTab !== "upcoming" ? "true" : "false"}
              style={{
                width: 294, flexShrink: 0,
                position: "sticky", top: 16,
                display: "flex", flexDirection: "column", gap: 12,
              }}
            >
              <UpcomingSidebar contests={contests} now={now} filterPlatform={filterPlatform} />
              <Legend />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}