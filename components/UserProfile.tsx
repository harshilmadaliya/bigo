"use client";

import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import CooldownButton from "./CooldownButton";
import { triggerRefresh, getLastRefresh } from "@/actions/refresh";
import { useRouter } from "next/navigation";

// ─── Types ───────────────────────────────────────────────────────────────────
interface LeetCodeContestStats {
  contestAttend: number;
  contestRating: number;
  contestGlobalRanking: number;
  totalParticipants: number;
  contestTopPercentage: number;
}

interface LeetCodeContestHistory {
  title: string;
  startTime: number;
  ranking: number;
  rating: number;
  problemsSolved: number;
  totalProblems: number;
  finishTimeInSeconds: number;
}

interface CodeforcesContestHistory {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

interface CFQuestionStat {
  rating: number;
  solvedCount: number;
  total: number;
}

interface DSAData {
  leetcode: {
    leetcodeContestStats: LeetCodeContestStats;
    leetcodeContestsHistory: LeetCodeContestHistory[];
    topicStats: Record<string, number>;
    leetCodeQuestionStats: {
      total: number;
      easy: number;
      medium: number;
      hard: number;
    };
    dailySubmissionActivity: Record<string, number>;
    streakStats: { maxStreak: number; totalActiveDays: number };
  };
  codeforces: {
    codeforcesContestStats: {
      contestsAttended: number;
      bestRank: number;
      maxRating: number;
      currentRating: number;
      currentTitle: string;
    };
    codeforcesContestsHistory: CodeforcesContestHistory[];
    topicStats: Record<string, number>;
    codeForcesQuestionStats: CFQuestionStat[];
    dailySubmissionActivity: Record<string, number>;
    streakStats: { maxStreak: number; totalActiveDays: number };
  };
}

// ─── Sample Data ──────────────────────────────────────────────────────────────
// const data: DSAData = {
//   leetcode: {
//     leetcodeContestStats: { contestAttend: 3, contestRating: 1446, contestGlobalRanking: 10802, totalParticipants: 200000, contestTopPercentage: 5.4 },
//     leetcodeContestsHistory: [
//       { title: "Biweekly Contest 157", startTime: 1748097000000, ranking: 10802, rating: 1446, problemsSolved: 1, totalProblems: 4, finishTimeInSeconds: 3637 },
//       { title: "Biweekly Contest 155", startTime: 1745677800000, ranking: 11551, rating: 1452, problemsSolved: 1, totalProblems: 4, finishTimeInSeconds: 1534 },
//       { title: "Biweekly Contest 152", startTime: 1742049000000, ranking: 15237, rating: 1467, problemsSolved: 1, totalProblems: 4, finishTimeInSeconds: 1749 },
//     ],
//     topicStats: { array: 77, hash_table: 29, string: 25, binary_search: 23, math: 17, dynamic_programming: 9, sliding_window: 12, sorting: 11, stack: 11, two_pointers: 8, greedy: 6, divide_and_conquer: 4, simulation: 3, matrix: 7, backtracking: 2, monotonic_stack: 7, bit_manipulation: 1, tree: 1, binary_tree: 1, enumeration: 1, "depth-first_search": 1, trie: 1 },
//     leetCodeQuestionStats: { total: 103, easy: 44, medium: 51, hard: 8 },
//     dailySubmissionActivity: { "1765497600": 4, "1765584000": 5, "1765670400": 4, "1765756800": 2, "1765843200": 5, "1766016000": 5, "1766102400": 2, "1766188800": 5, "1766361600": 4, "1766448000": 7, "1766534400": 2, "1766620800": 9, "1766707200": 5, "1766793600": 13, "1766880000": 7, "1766966400": 6, "1767052800": 4, "1767139200": 2, "1767225600": 14, "1767312000": 4, "1767484800": 4, "1767571200": 1, "1767830400": 1, "1767916800": 3, "1769990400": 1, "1770076800": 6, "1770249600": 3, "1770336000": 15, "1770422400": 10, "1770508800": 1, "1770595200": 3, "1770681600": 6, "1770768000": 11, "1770940800": 1, "1771027200": 6, "1771113600": 3, "1771372800": 8, "1771545600": 3, "1771718400": 7, "1771977600": 11, "1772064000": 2, "1772409600": 30, "1772496000": 10, "1772755200": 11, "1772841600": 5, "1772928000": 10, "1773014400": 6, "1773100800": 4, "1773187200": 2, "1773273600": 8, "1773360000": 3, "1773446400": 1, "1774569600": 6, "1774656000": 1, "1775347200": 5 },
//     streakStats: { maxStreak: 12, totalActiveDays: 55 },
//   },
//   codeforces: {
//     codeforcesContestStats: { contestsAttended: 2, bestRank: 30, maxRating: 1502, currentRating: 1502, currentTitle: "Specialist" },
//     codeforcesContestsHistory: [
//       { contestId: 1, contestName: "Codeforces Beta Round 1", handle: "Fefer_Ivan", rank: 30, ratingUpdateTimeSeconds: 1266588000, oldRating: 0, newRating: 1502 },
//       { contestId: 1, contestName: "Codeforces Beta Round 1", handle: "Fefer_Ivan", rank: 30, ratingUpdateTimeSeconds: 1266588000, oldRating: 0, newRating: 1502 },
//     ],
//     topicStats: { math: 26, greedy: 24, implementation: 21, "brute force": 10, strings: 9, "constructive algorithms": 9, "*special": 5, "number theory": 5, sortings: 5, "graph matchings": 1, bitmasks: 1, "data structures": 1, dp: 1, combinatorics: 1, "two pointers": 1, geometry: 1, games: 2 },
//     codeForcesQuestionStats: [{ rating: 800, solvedCount: 34, total: 59 }, { rating: 900, solvedCount: 20, total: 59 }],
//     dailySubmissionActivity: { "1771286400": 1, "1772064000": 23, "1772150400": 5, "1772409600": 3, "1772496000": 21, "1772582400": 9, "1772668800": 4, "1772755200": 21, "1772841600": 15, "1772928000": 22, "1773014400": 4, "1773100800": 17, "1773187200": 14, "1773273600": 6, "1773360000": 28, "1773792000": 3, "1774051200": 9, "1774224000": 5, "1774483200": 14, "1774569600": 18, "1774656000": 20, "1774742400": 26, "1774828800": 14, "1775088000": 8, "1775174400": 22 },
//     streakStats: { maxStreak: 9, totalActiveDays: 21 },
//   },
// };

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function fmtTime(s: number) {
  const m = Math.floor(s / 60),
    sec = s % 60;
  return `${m}m ${sec}s`;
}
function totalCFSolved(stats: CFQuestionStat[]) {
  return stats[0].total;
}

// ─── Mini SVG Rating Line ─────────────────────────────────────────────────────
function SparkLine({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values),
    max = Math.max(...values);
  const range = max - min || 1;
  const w = 260,
    h = 60,
    pad = 6;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - 2 * pad);
    const y = h - pad - ((v - min) / range) * (h - 2 * pad);
    return `${x},${y}`;
  });
  const area = `M${pts[0]} L${pts.join(" L")} L${w - pad},${h} L${pad},${h} Z`;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-16"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          id={`g${color.replace("#", "")}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#g${color.replace("#", "")})`} />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {values.map((v, i) => {
        const x = pad + (i / (values.length - 1)) * (w - 2 * pad);
        const y = h - pad - ((v - min) / range) * (h - 2 * pad);
        return <circle key={i} cx={x} cy={y} r="2.5" fill={color} />;
      })}
    </svg>
  );
}

// ─── Heatmap ──────────────────────────────────────────────────────────────────
function Heatmap({
  activity,
  palette,
}: {
  activity: Record<string, number>;
  palette: string[];
}) {
  const vals = Object.values(activity);
  const max = Math.max(...vals, 1);
  const cells = Array.from({ length: 182 }, (_, i) => {
    const keys = Object.keys(activity).sort();
    const key = keys[i % keys.length];
    const v = key ? activity[key] || 0 : 0;
    const lvl =
      v === 0
        ? 0
        : v < max * 0.25
          ? 1
          : v < max * 0.5
            ? 2
            : v < max * 0.75
              ? 3
              : 4;
    return lvl;
  });
  return (
    <div
      className="grid gap-0.5"
      style={{ gridTemplateColumns: "repeat(26, 1fr)" }}
    >
      {cells.map((lvl, i) => (
        <div
          key={i}
          className="aspect-square rounded-[2px]"
          style={{ background: palette[lvl] }}
        />
      ))}
    </div>
  );
}

// ─── Bar Row ──────────────────────────────────────────────────────────────────
function BarRow({
  label,
  count,
  max,
  color,
  labelClass = "",
}: {
  label: string;
  count: number;
  max: number;
  color: string;
  labelClass?: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className={`text-xs w-24 shrink-0 truncate ${labelClass}`}>
        {label}
      </span>
      <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.round((count / max) * 100)}%`,
            background: color,
          }}
        />
      </div>
      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 min-w-[22px] text-right">
        {count}
      </span>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl p-3.5 border border-zinc-200/60 dark:border-zinc-700/40">
      <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mb-1">
        {label}
      </div>
      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
}

// ─── Contest Row ──────────────────────────────────────────────────────────────
function ContestRow({
  name,
  date,
  rank,
  delta,
  rating,
}: {
  name: string;
  date: string;
  rank: number;
  delta: number;
  rating: number;
}) {
  const up = delta >= 0;
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg mb-2 border border-zinc-200/40 dark:border-zinc-700/30">
      <div>
        <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">
          {name}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{date}</div>
      </div>
      <div className="flex items-center gap-4 text-right">
        <div>
          <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            #{rank.toLocaleString()}
          </div>
          <div className="text-[11px] text-zinc-400">rank</div>
        </div>
        <div
          className={`text-sm font-bold ${up ? "text-emerald-500" : "text-red-500"}`}
        >
          {up ? "+" : ""}
          {delta}
        </div>
        <div className="text-xs text-zinc-400">{rating}</div>
      </div>
    </div>
  );
}

// ─── Donut Chart (pure CSS/SVG) ───────────────────────────────────────────────
function DonutChart({ lc, cf }: { lc: number; cf: number }) {
  const total = lc + cf;
  const lcPct = (lc / total) * 100;
  const r = 40,
    c = 50,
    circ = 2 * Math.PI * r;
  const lcDash = (lcPct / 100) * circ;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#8e51ff"
        strokeWidth="18"
        className=" "
      />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#8B5CF6"
        strokeWidth="18"
        strokeDasharray={`${circ - lcDash} ${lcDash}`}
        strokeLinecap="butt"
        transform={`rotate(-90 ${c} ${c})`}
      />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#F59E0B"
        strokeWidth="18"
        strokeDasharray={`${lcDash} ${circ - lcDash}`}
        strokeLinecap="butt"
        strokeDashoffset={0}
        transform={`rotate(-90 ${c} ${c})`}
      />
      <text
        x={c}
        y={c - 4}
        textAnchor="middle"
        className="fill-zinc-800 dark:fill-zinc-200 text-[10px] font-bold"
        style={{ fontSize: 10, fontWeight: 700, fill: "currentColor" }}
      >
        {total}
      </text>
      <text
        x={c}
        y={c + 9}
        textAnchor="middle"
        style={{ fontSize: 6, fill: "#a1a1aa" }}
      >
        total
      </text>
    </svg>
  );
}

type UserProfileProps = {
  userProfile: string;
  userData: UserDataType;
  userDetails: UserDetails;
};

const emptyData = {
  userData: {
    codeforces: {
      codeforcesContestStats: {
        contestsAttended: 0,
        bestRank: 0,
        maxRating: 0,
        currentRating: 0,
        currentTitle: "",
      },
      codeforcesContestsHistory: [
        {
          contestId: 0,
          contestName: "",
          handle: "",
          rank: 0,
          ratingUpdateTimeSeconds: 0,
          oldRating: 0,
          newRating: 0,
        },
      ],
      topicStats: {
        "": 0,
      },
      codeForcesQuestionStats: [
        {
          rating: 0,
          solvedCount: 0,
          total: 0,
        },
      ],
      dailySubmissionActivity: {
        "": 0,
      },
      streakStats: {
        maxStreak: 0,
        totalActiveDays: 0,
      },
    },
    leetcode: {
      leetcodeContestStats: {
        contestAttend: 0,
        contestRating: 0,
        contestGlobalRanking: 0,
        totalParticipants: 0,
        contestTopPercentage: 0,
      },
      leetcodeContestsHistory: [
        {
          title: "",
          startTime: 0,
          ranking: 0,
          rating: 0,
          problemsSolved: 0,
          totalProblems: 0,
          finishTimeInSeconds: 0,
        },
      ],
      topicStats: {
        "": 0,
      },
      leetCodeQuestionStats: { total: 0, easy: 0, medium: 0, hard: 0 },
      dailySubmissionActivity: {
        "": 0,
      },
      streakStats: { maxStreak: 0, totalActiveDays: 0 },
    },
    userId: "",
  },
};

const FIFTEEN_MIN = 30 * 1000;

// ─── Main Component ───────────────────────────────────────────────────────────
const UserProfile = ({
  userProfile,
  userData,
  userDetails,
}: UserProfileProps) => {
  const { data: session, status } = useSession();

  const router = useRouter();

  const [lastRefresh, setLastRefresh] = useState<any>(null);

  const [contestTab, setContestTab] = useState<"lc" | "cf">("lc");
  const [topicTab, setTopicTab] = useState<"lc" | "cf">("lc");
  const [heatTab, setHeatTab] = useState<"lc" | "cf" | "all">("lc");

  const data = userData.userData;

  // console.log("plateform data : "  +data.codeforces)
  // console.log("plateform data : "  +data.leetcode)
  // console.log("User Details data : " + userDetails.leetcodeProfile);

  const lc = data.leetcode || emptyData.userData.leetcode;
  const cf = data.codeforces || emptyData.userData.codeforces;
  const lcTotal = lc.leetCodeQuestionStats.total;
  const cfTotal = totalCFSolved(cf.codeForcesQuestionStats);
  const totalSolved = lcTotal + cfTotal;

  // Topic data
  const lcTopics = Object.entries(lc.topicStats)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 10)
    .map(([k, v]) => ({ name: k.replace(/_/g, " "), count: v }));
  const cfTopics = Object.entries(cf.topicStats)
    .sort((a: any, b: any) => b[1] - a[1])
    .map(([k, v]) => ({ name: k, count: v }));
  const activeTopics = topicTab === "lc" ? lcTopics : cfTopics;
  const topicMax = activeTopics[0]?.count || (1 as number);

  // Heatmap palette
  const greenPal = ["#f4f4f5", "#C0DD97", "#639922", "#3B6D11", "#173404"];
  const purpPal = ["#f4f4f5", "#DDD6FE", "#8B5CF6", "#5B21B6", "#2E1065"];
  const heatActivity =
    heatTab === "lc"
      ? lc.dailySubmissionActivity
      : heatTab === "cf"
        ? cf.dailySubmissionActivity
        : { ...lc.dailySubmissionActivity, ...cf.dailySubmissionActivity };
  const heatPal = heatTab === "cf" ? purpPal : greenPal;

  // Rating histories
  const lcRatings = lc.leetcodeContestsHistory.map((c) => c.rating).reverse();
  const cfRatings = cf.codeforcesContestsHistory.map((c) => c.newRating);

  // CF question bars
  const cfQMax = Math.max(
    ...cf.codeForcesQuestionStats.map((s) => s.solvedCount),
  );

  const ratingColor: Record<string, string> = {
    800: "#94A3B8",
    900: "#4ade80",
    1000: "#16a34a",
    1100: "#3b82f6",
    1200: "#2563eb",
    1300: "#7c3aed",
  };

  // fetch on Last Refresh
  useEffect(() => {
    const fetchData = async () => {
      const lastRefresh = await getLastRefresh(userDetails.email);
      setLastRefresh(lastRefresh);
    };

    fetchData();
  }, []);

  if (status == "loading") {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-4 animate-pulse">
          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
            <div className="flex gap-4 items-start mb-4">
              <div className="w-16 h-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
            <div className="h-4 w-1/4 rounded bg-zinc-200 dark:bg-zinc-700 mb-4" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-700" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-zinc-950 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        {/* ── Profile Card ── */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="flex gap-4 items-start mb-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-2xl font-bold text-amber-600 dark:text-amber-400 border-2 border-amber-200 dark:border-amber-800">
                <Image
                  className="rounded-full"
                  src={`${userDetails.imageUrl || "None"}`}
                  width={200}
                  height={200}
                  alt={userDetails.name as string || "None"}
                />
              </div>
              <div className="absolute inset-[-3px] rounded-full border-2 border-amber-400/60 pointer-events-none" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {userDetails.name || session?.user?.name}
              </div>
              <div className="text-xs text-zinc-400 mb-2">
                @{userProfile} · Member since{" "}
                {new Date(userDetails.createdAt).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-zinc-400 mb-2">
                <span>📍 {userDetails.country}</span>
                <span>
                  🎓 {userDetails.college}· {userDetails.branch}, 3rd year
                </span>
                <span className="text-emerald-500 font-medium">
                  ● Active today
                </span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed max-w-md">
                {userDetails.bio}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                  LeetCode connected
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400">
                  Codeforces connected
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
                  🔥 {lc.streakStats.maxStreak}-day streak
                </span>
              </div>
            </div>
          </div>
          <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3">
            <div className="flex flex-wrap justify-center gap-2">
              {[
                ["GitHub", `${userDetails.github}`],
                ["LinkedIn", `${userDetails.linkedin}`],
                ["Twitter", `${userDetails.twitter}`],
                ["Instagram", `${userDetails.instagram}`],
                ["Email", `${userDetails.email}`],
              ].map(([plat, handle]) => (
                <a
                  key={plat}
                  href={`${handle}`}
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors"
                >
                  <span className="font-medium">{plat}</span>
                  <span className="text-zinc-400">{handle}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {(session?.user as User)?.userId == userProfile && (
          <div className="">
            <Link href={"/profile/edit"} className="p-2 border">
              Edit Profile
            </Link>
          </div>
        )}

        <CooldownButton
          cooldownTime={50000}
          lastRefresh={lastRefresh}
          onClick={async () => {
            const res = await triggerRefresh(
              userDetails.email,
              userDetails.leetcodeProfile,
              userDetails.codeforcesProfile,
              50000,
            );

            if(res?.success) { 
              router.refresh(); // THIS updates server data without hard reload
            }
          }}
        />
        {/* ── Top Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Total solved"
            value={totalSolved}
            sub="across 2 platforms"
          />
          <StatCard
            label="Max streak"
            value={`${lc.streakStats.maxStreak}d`}
            sub={`${lc.streakStats.totalActiveDays} active days`}
          />
          <StatCard
            label="LC Rating"
            value={
              lc.leetcodeContestStats.contestRating ||
              lc.leetcodeContestsHistory[0]?.rating ||
              "—"
            }
            sub={`Top ${lc.leetcodeContestStats.contestTopPercentage || "5"}%`}
          />
          <StatCard
            label="CF Rating"
            value={
              cf.codeforcesContestStats.currentRating ||
              cf.codeforcesContestsHistory[0]?.newRating ||
              "—"
            }
            sub={cf.codeforcesContestStats.currentTitle}
          />
        </div>

        {/* ── Contest Performance ── */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Contest Performance
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => setContestTab("lc")}
                className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-colors ${contestTab === "lc" ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700" : "border-zinc-200 dark:border-zinc-700 text-zinc-500"}`}
              >
                LeetCode
              </button>
              <button
                onClick={() => setContestTab("cf")}
                className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-colors ${contestTab === "cf" ? "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700" : "border-zinc-200 dark:border-zinc-700 text-zinc-500"}`}
              >
                Codeforces
              </button>
            </div>
          </div>

          {contestTab === "lc" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                <StatCard
                  label="Contests attended"
                  value={
                    lc.leetcodeContestStats.contestAttend ||
                    lc.leetcodeContestsHistory.length
                  }
                  sub="biweekly + weekly"
                />
                <StatCard
                  label="Best rank"
                  value={`#${Math.min(...lc.leetcodeContestsHistory.map((c) => c.ranking)).toLocaleString()}`}
                  sub="global"
                />
                <StatCard
                  label="Best rating"
                  value={Math.max(
                    ...lc.leetcodeContestsHistory.map((c) => c.rating),
                  )}
                  sub={`current: ${lc.leetcodeContestsHistory[0]?.rating || "—"}`}
                />
              </div>
              <div className="mb-3">
                <SparkLine values={lcRatings} color="#F59E0B" />
              </div>
              <div className="text-xs font-medium text-zinc-500 mb-2">
                Recent contests
              </div>
              {lc.leetcodeContestsHistory.map((c, i) => {
                const prev = lc.leetcodeContestsHistory[i + 1];
                const delta = prev ? c.rating - prev.rating : 0;
                return (
                  <ContestRow
                    key={i}
                    name={c.title}
                    date={fmtDate(c.startTime)}
                    rank={c.ranking}
                    delta={delta}
                    rating={c.rating}
                  />
                );
              })}
            </>
          )}

          {contestTab === "cf" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                <StatCard
                  label="Contests"
                  value={
                    cf.codeforcesContestStats.contestsAttended ||
                    cf.codeforcesContestsHistory.length
                  }
                  sub="Div 2 + Div 3"
                />
                <StatCard
                  label="Best rank"
                  value={`#${(cf.codeforcesContestStats.bestRank || Math.min(...cf.codeforcesContestsHistory.map((c) => c.rank))).toLocaleString()}`}
                />
                <StatCard
                  label="Max rating"
                  value={
                    cf.codeforcesContestStats.maxRating ||
                    Math.max(
                      ...cf.codeforcesContestsHistory.map((c) => c.newRating),
                    )
                  }
                />
                <StatCard
                  label="Title"
                  value={cf.codeforcesContestStats.currentTitle}
                  sub={`rating: ${cf.codeforcesContestStats.currentRating || cf.codeforcesContestsHistory[0]?.newRating || "—"}`}
                />
              </div>
              <div className="mb-3">
                <SparkLine values={cfRatings} color="#8B5CF6" />
              </div>
              <div className="text-xs font-medium text-zinc-500 mb-2">
                Recent contests
              </div>
              {cf.codeforcesContestsHistory.map((c, i) => {
                const delta = c.newRating - c.oldRating;
                return (
                  <ContestRow
                    key={i}
                    name={c.contestName}
                    date={fmtDate(c.ratingUpdateTimeSeconds * 1000)}
                    rank={c.rank}
                    delta={delta}
                    rating={c.newRating}
                  />
                );
              })}
            </>
          )}
        </div>

        {/* ── Difficulty & Topics ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Difficulty */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
              Difficulty Breakdown
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
              LeetCode
            </div>
            <BarRow
              label="Easy"
              count={lc.leetCodeQuestionStats.easy}
              max={lc.leetCodeQuestionStats.total}
              color="#16a34a"
              labelClass="text-emerald-600 dark:text-emerald-400 font-medium"
            />
            <BarRow
              label="Medium"
              count={lc.leetCodeQuestionStats.medium}
              max={lc.leetCodeQuestionStats.total}
              color="#d97706"
              labelClass="text-amber-600 dark:text-amber-400 font-medium"
            />
            <BarRow
              label="Hard"
              count={lc.leetCodeQuestionStats.hard}
              max={lc.leetCodeQuestionStats.total}
              color="#dc2626"
              labelClass="text-red-600 dark:text-red-400 font-medium"
            />

            <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2 mt-4">
              Codeforces — by rating
            </div>
            {cf.codeForcesQuestionStats.map((s) => (
              <BarRow
                key={s.rating}
                label={String(s.rating)}
                count={s.solvedCount}
                max={cfQMax}
                color={ratingColor[s.rating] || "#8B5CF6"}
                labelClass="text-zinc-500 font-medium"
              />
            ))}
          </div>

          {/* Topics */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Topic Breakdown
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setTopicTab("lc")}
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border transition-colors ${topicTab === "lc" ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700" : "border-zinc-200 dark:border-zinc-700 text-zinc-400"}`}
                >
                  LC
                </button>
                <button
                  onClick={() => setTopicTab("cf")}
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border transition-colors ${topicTab === "cf" ? "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700" : "border-zinc-200 dark:border-zinc-700 text-zinc-400"}`}
                >
                  CF
                </button>
              </div>
            </div>
            {activeTopics.map((t: any) => (
              <BarRow
                key={t.name}
                label={t.name}
                count={t.count}
                max={topicMax as number}
                color={topicTab === "lc" ? "#F59E0B" : "#8B5CF6"}
              />
            ))}
          </div>
        </div>

        {/* ── Solve Activity Heatmap ── */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Solve Activity
            </div>
            <div className="flex gap-1.5">
              {(["lc", "cf", "all"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setHeatTab(t)}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${heatTab === t ? (t === "cf" ? "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700" : "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700") : "border-zinc-200 dark:border-zinc-700 text-zinc-400"}`}
                >
                  {t === "lc"
                    ? "LeetCode"
                    : t === "cf"
                      ? "Codeforces"
                      : "Combined"}
                </button>
              ))}
            </div>
          </div>
          <div className="text-[11px] text-zinc-400 mb-2">
            Last 6 months —{" "}
            {heatTab === "lc"
              ? "LeetCode"
              : heatTab === "cf"
                ? "Codeforces"
                : "Combined"}
          </div>
          <Heatmap activity={heatActivity} palette={heatPal} />
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[11px] text-zinc-400">Less</span>
            {heatPal.map((c, i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-[2px]"
                style={{ background: c }}
              />
            ))}
            <span className="text-[11px] text-zinc-400">More</span>
          </div>
        </div>

        {/* ── Platform Split + Monthly ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
              Platform Split
            </div>
            <div className="flex gap-4 mb-3">
              <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
                LeetCode {lcTotal}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className="w-2.5 h-2.5 rounded-sm bg-violet-500 inline-block" />
                Codeforces {cfTotal}
              </span>
            </div>
            <div className="w-40 h-40 mx-auto">
              <DonutChart lc={lcTotal} cf={cfTotal} />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
              Streak Stats
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <StatCard
                label="LC Max Streak"
                value={`${lc.streakStats.maxStreak}d`}
                sub={`${lc.streakStats.totalActiveDays} active days`}
              />
              <StatCard
                label="CF Max Streak"
                value={`${cf.streakStats.maxStreak}d`}
                sub={`${cf.streakStats.totalActiveDays} active days`}
              />
            </div>
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-2 mt-3">
              Questions Solved
            </div>
            <div className="flex gap-3">
              <div className="flex-1 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-center border border-amber-100 dark:border-amber-900/40">
                <div className="text-2xl font-bold text-amber-600">
                  {lcTotal}
                </div>
                <div className="text-[11px] text-amber-500/80">LeetCode</div>
              </div>
              <div className="flex-1 bg-violet-50 dark:bg-violet-900/20 rounded-xl p-3 text-center border border-violet-100 dark:border-violet-900/40">
                <div className="text-2xl font-bold text-violet-600">
                  {cfTotal}
                </div>
                <div className="text-[11px] text-violet-500/80">Codeforces</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent Contest Details ── */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
            Recent LC Contest Details
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                  <th className="pb-2 pr-4 font-semibold">Contest</th>
                  <th className="pb-2 pr-4 font-semibold text-right">Rank</th>
                  <th className="pb-2 pr-4 font-semibold text-right">Solved</th>
                  <th className="pb-2 pr-4 font-semibold text-right">Time</th>
                  <th className="pb-2 font-semibold text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {lc.leetcodeContestsHistory.map((c, i) => (
                  <tr
                    key={i}
                    className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0"
                  >
                    <td className="py-2 pr-4 text-zinc-700 dark:text-zinc-300 font-medium max-w-[160px] truncate">
                      {c.title}
                    </td>
                    <td className="py-2 pr-4 text-right text-zinc-600 dark:text-zinc-400">
                      #{c.ranking.toLocaleString()}
                    </td>
                    <td className="py-2 pr-4 text-right text-zinc-600 dark:text-zinc-400">
                      {c.problemsSolved}/{c.totalProblems}
                    </td>
                    <td className="py-2 pr-4 text-right text-zinc-400">
                      {fmtTime(c.finishTimeInSeconds)}
                    </td>
                    <td className="py-2 text-right font-bold text-amber-500">
                      {c.rating}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
