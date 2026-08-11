import { WorkspacePlatformData } from "@/types/WorkspaceTypes";
import { EASY, HARD, MEDIUM, USER_COLORS } from "./constants";
import {
  Column,
  MemberPeriodDetail,
  Period,
  PeriodTotal,
  RatingBarDatum,
} from "./types";

// Distinct gradient color per rating bucket: hue sweeps red (800) → violet (3500+).
export function cfBucketColor(rating: number) {
  const min = 800;
  const max = 3500;
  const t = Math.max(0, Math.min(1, (rating - min) / (max - min)));
  return `hsl(${Math.round(0 + t * 280)}, 70%, 50%)`;
}

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function assignFriendColors(memberIds: string[]): Record<string, string> {
  const sorted = [...memberIds].sort(
    (a, b) => hashString(a) - hashString(b) || a.localeCompare(b),
  );
  const map: Record<string, string> = {};
  sorted.forEach((id, i) => {
    map[id] = USER_COLORS[(i + 1) % USER_COLORS.length];
  });
  return map;
}

// ---------------------------------------------------------------------------
// Pure data builders, factored out so they can be typed and reused without
// creating new function identities inside the component body.
// ---------------------------------------------------------------------------
export function buildPlatformSplitData(columns: Column[]) {
  return columns.map((c) => {
    const lc = c.data?.leetcode?.leetCodeQuestionStats?.total || 0;
    const cf = (c.data?.codeforces?.codeForcesQuestionStats || []).reduce(
      (sum, r) => sum + (r.solvedCount || 0),
      0,
    );
    return {
      name: c.name,
      userColor: c.color,
      userId: c.userId,
      __hoverKey: c.userId,
      leetcode: lc,
      codeforces: cf,
    };
  });
}

export function buildLcDifficultyData(columns: Column[]) {
  const categories: Array<{
    key: "easy" | "medium" | "hard";
    label: string;
    color: string;
  }> = [
    { key: "easy", label: "Easy", color: EASY },
    { key: "medium", label: "Medium", color: MEDIUM },
    { key: "hard", label: "Hard", color: HARD },
  ];
  return categories.map((cat) => {
    const row: Record<string, any> = {
      category: cat.label,
      __color: cat.color,
      __hoverKey: cat.label,
    };
    columns.forEach((c) => {
      row[c.userId] = c.data?.leetcode?.leetCodeQuestionStats?.[cat.key] || 0;
    });
    return row;
  });
}

export function buildCfBucketData(columns: Column[]) {
  const ratingsSet = new Set<number>();
  columns.forEach((c) =>
    (c.data?.codeforces?.codeForcesQuestionStats || []).forEach((r) =>
      ratingsSet.add(r.rating),
    ),
  );
  const ratings = Array.from(ratingsSet).sort((a, b) => a - b);
  return ratings.map((rating) => {
    const row: Record<string, any> = {
      rating,
      __color: cfBucketColor(rating),
      __hoverKey: String(rating),
    };
    columns.forEach((c) => {
      const entry = (c.data?.codeforces?.codeForcesQuestionStats || []).find(
        (r) => r.rating === rating,
      );
      row[c.userId] = entry?.solvedCount || 0;
    });
    return row;
  });
}

type LCContest = NonNullable<
  WorkspacePlatformData["leetcode"]
>["leetcodeContestsHistory"][number];
type CFContest = NonNullable<
  WorkspacePlatformData["codeforces"]
>["codeforcesContestsHistory"][number];

export type LCLastContestInfo = {
  userId: string;
  name: string;
  color: string;
  last: LCContest | null;
  delta: number | null;
};

export type CFLastContestInfo = {
  userId: string;
  name: string;
  color: string;
  last: CFContest | null;
  delta: number | null;
};

export function buildLcLastContest(columns: Column[]): LCLastContestInfo[] {
  return columns.map((c) => {
    const hist = [
      ...(c.data?.leetcode?.leetcodeContestsHistory || []),
    ].sort((a, b) => a.startTime - b.startTime);
    const last = hist[hist.length - 1] || null;
    const prev = hist[hist.length - 2] || null;
    const delta = last && prev ? last.rating - prev.rating : null;
    return { userId: c.userId, name: c.name, color: c.color, last, delta };
  });
}

export function buildCfLastContest(columns: Column[]): CFLastContestInfo[] {
  return columns.map((c) => {
    const hist = [
      ...(c.data?.codeforces?.codeforcesContestsHistory || []),
    ].sort((a, b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds);
    const last = hist[hist.length - 1] || null;
    const delta = last ? last.newRating - last.oldRating : null;
    return { userId: c.userId, name: c.name, color: c.color, last, delta };
  });
}

export function buildLcRatingData(
  columns: Column[],
  lastContest: LCLastContestInfo[],
): RatingBarDatum[] {
  return columns.map((c) => ({
    name: c.name,
    rating: c.data?.leetcode?.leetcodeContestStats?.contestRating || 0,
    fill: c.color,
    userId: c.userId,
    __hoverKey: c.userId,
    delta: lastContest.find((r) => r.userId === c.userId)?.delta ?? null,
  }));
}

export function buildCfRatingData(
  columns: Column[],
  lastContest: CFLastContestInfo[],
): RatingBarDatum[] {
  return columns.map((c) => {
    const rating =
      c.data?.codeforces?.codeforcesContestStats?.currentRating || 0;
    return {
      name: c.name,
      rating,
      fill: c.color,
      userId: c.userId,
      __hoverKey: c.userId,
      delta: lastContest.find((r) => r.userId === c.userId)?.delta ?? null,
    };
  });
}

export type TimelinePoint = {
  // ms epoch — the real x-axis position (LC startTime is already ms; CF is
  // converted to ms by the caller via `ratingUpdateTimeSeconds * 1000`).
  time: number;
  // Unique contest identity within the platform, shared across members who
  // attended the same contest (LC: String(startTime), CF: String(contestId)).
  key: string;
  rating: number;
  title: string;
};

// Merges every real contest (from every member) into one shared, true-time
// x-axis. Each contest becomes its own row — a member who skipped it gets null
// — so positions reflect real dates instead of per-user contest indices.
export function buildTimeline(
  columns: Column[],
  getHistory: (d: WorkspacePlatformData) => TimelinePoint[],
) {
  const contestMap = new Map<string, { time: number; title: string }>();
  const userRatings: { userId: string; map: Map<string, number> }[] =
    columns.map((c) => {
      const map = new Map<string, number>();
      if (c.data) {
        for (const p of getHistory(c.data)) {
          if (!contestMap.has(p.key)) {
            contestMap.set(p.key, { time: p.time, title: p.title });
          }
          map.set(p.key, p.rating);
        }
      }
      return { userId: c.userId, map };
    });

  const contests = Array.from(contestMap.entries()).sort(
    (a, b) => a[1].time - b[1].time,
  );

  return contests.map(([key, { time, title }]) => {
    const row: Record<string, any> = { t: time, contest: title };
    userRatings.forEach(({ userId, map }) => {
      row[userId] = map.get(key) ?? null;
    });
    return row;
  });
}

// ---------------------------------------------------------------------------
// Today Solved — helpers. "Solved" here means the daily submission counts
// (LeetCode submissionCalendar + Codeforces all-submission activity), bucketed
// by UTC day-start keys, merged across both platforms per member.
// ---------------------------------------------------------------------------
export function getDayKey(d: Date): string {
  // UTC day-start epoch seconds, matching dailySubmissionActivity keys.
  return String(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 1000));
}

export function getPeriodDayKeys(period: Period): string[] {
  const now = new Date();
  if (period === "today") return [getDayKey(now)];
  if (period === "week") {
    // Monday of the current week, then 7 days.
    const day = now.getDay(); // 0 = Sunday
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
    return Array.from({ length: 7 }, (_, i) =>
      getDayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)),
    );
  }
  const y = now.getFullYear();
  const m = now.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => getDayKey(new Date(y, m, i + 1)));
}

// Display label for the selected period — matches the boundaries used by
// getPeriodDayKeys (Mon-start week), shown right under the "Today Solved" title.
export function getPeriodLabel(period: Period): string {
  const now = new Date();
  if (period === "today") {
    return now.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }
  if (period === "week") {
    const day = now.getDay(); // 0 = Sunday
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
    return `${monday.toLocaleDateString("en-US", opts)} – ${sunday.toLocaleDateString("en-US", opts)}`;
  }
  return now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function buildPeriodTotals(columns: Column[], period: Period): PeriodTotal[] {
  const dayKeys = new Set(getPeriodDayKeys(period));
  return columns.map((c) => {
    const lc = c.data?.leetcode?.dailySubmissionActivity ?? {};
    const cf = c.data?.codeforces?.dailySubmissionActivity ?? {};
    let total = 0;
    for (const k of dayKeys) total += (lc[k] || 0) + (cf[k] || 0);
    return { userId: c.userId, name: c.name, color: c.color, total };
  });
}

// Per-member details for a period: total solved plus LeetCode and Codeforces
// counts summed separately over the period's day keys.
export function buildPeriodMemberDetails(
  columns: Column[],
  period: Period,
): MemberPeriodDetail[] {
  const dayKeys = new Set(getPeriodDayKeys(period));
  return columns.map((c) => {
    const lc = c.data?.leetcode?.dailySubmissionActivity ?? {};
    const cf = c.data?.codeforces?.dailySubmissionActivity ?? {};
    let leetcode = 0;
    let codeforces = 0;
    for (const k of dayKeys) {
      leetcode += lc[k] || 0;
      codeforces += cf[k] || 0;
    }
    return {
      userId: c.userId,
      name: c.name,
      color: c.color,
      total: leetcode + codeforces,
      leetcode,
      codeforces,
    };
  });
}
