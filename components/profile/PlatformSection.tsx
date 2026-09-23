"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  Sector,
} from "recharts";
import SubmissionHeatmap from "./SubmissionHeatmap";
import { useCountUp } from "@/lib/profile/useCountUp";
import SinglePlatformRatingTimelineChart from "./SinglePlatformRatingTimelineChart";
import CountUp from "react-countup";

interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

interface LegendEntry {
  name: string;
  color: string;
  value: number;
}

export type LeetCodeSlice = {
  leetcodeContestStats: {
    contestAttend: number;
    contestRating: number;
    contestGlobalRanking: number;
    totalParticipants: number;
    contestTopPercentage: number;
  };
  leetcodeContestsHistory: {
    title: string;
    startTime: number;
    ranking: number;
    rating: number;
    problemsSolved: number;
    totalProblems: number;
    finishTimeInSeconds: number;
  }[];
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

export type CodeforcesSlice = {
  codeforcesContestStats: {
    contestsAttended: number;
    bestRank: number;
    maxRating: number;
    currentRating: number;
    currentTitle: string;
  };
  codeforcesContestsHistory: {
    contestId: number;
    contestName: string;
    rank: number;
    ratingUpdateTimeSeconds: number;
    oldRating: number;
    newRating: number;
  }[];
  topicStats: Record<string, number>;
  codeForcesQuestionStats: {
    rating: number;
    solvedCount: number;
    total: number;
  }[];
  dailySubmissionActivity: Record<string, number>;
  streakStats: { maxStreak: number; totalActiveDays: number };
};

type PlatformSectionProps =
  | { platform: "leetcode"; data: LeetCodeSlice; userId: string }
  | { platform: "codeforces"; data: CodeforcesSlice; userId: string };

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "11px",
  fontFamily: "var(--font-jetbrains-mono)",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderActiveShape(props: any) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } =
    props;
  return (
    <motion.g
      initial={false}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <AnimatePresence>
        <motion.g
          key="glow"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.25, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          <Sector
            cx={cx}
            cy={cy}
            innerRadius={innerRadius}
            outerRadius={outerRadius + 12}
            startAngle={startAngle}
            endAngle={endAngle}
            fill={fill}
          />
        </motion.g>
      </AnimatePresence>
      <motion.g
        initial={false}
        animate={{ scale: 1.05, translateX: 4, translateY: -4 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 6}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke="var(--panel)"
          strokeWidth={3}
        />
      </motion.g>
    </motion.g>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number,
) {
  const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
  const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
  const startInner = polarToCartesian(cx, cy, rInner, endAngle);
  const endInner = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    "M",
    startOuter.x,
    startOuter.y,
    "A",
    rOuter,
    rOuter,
    0,
    largeArc,
    0,
    endOuter.x,
    endOuter.y,
    "L",
    endInner.x,
    endInner.y,
    "A",
    rInner,
    rInner,
    0,
    largeArc,
    1,
    startInner.x,
    startInner.y,
    "Z",
  ].join(" ");
}

function DonutChart({
  data,
  hoveredIndex,
  onHover,
  onLeave,
}: {
  data: DonutSlice[];
  hoveredIndex: number | null;
  onHover: (i: number) => void;
  onLeave: () => void;
}) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 80;
  const rInner = 50;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const gap = data.length > 1 ? 0.5 : 0;

  let angleAcc = 0;
  const slices = data.map((d) => {
    const sweep = (d.value / total) * 360;
    const start = angleAcc + gap / 2;
    const end = angleAcc + Math.max(sweep - gap / 2, 0);
    angleAcc += sweep;
    return { ...d, start, end: Math.max(end, start) };
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      {slices.map((s, idx) => {
        const active = hoveredIndex === idx;
        const dimmed = hoveredIndex !== null && !active;
        return (
          <path
            key={s.name}
            d={arcPath(cx, cy, rOuter, rInner, s.start, s.end)}
            fill={s.color}
            stroke="var(--panel)"
            strokeWidth={1}
            onMouseEnter={() => onHover(idx)}
            onMouseLeave={onLeave}
            style={{
              cursor: "pointer",
              opacity: dimmed ? 0.28 : 1,
              transform: active ? "scale(1.045)" : "scale(1)",
              transformOrigin: `${cx}px ${cy}px`,
              transition:
                "transform 320ms cubic-bezier(0.22,1,0.36,1), opacity 320ms cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        );
      })}
    </svg>
  );
}

function SyncedLegend({
  entries,
  hoveredIndex,
  onHover,
  onLeave,
}: {
  entries: LegendEntry[];
  hoveredIndex: number | null;
  onHover: (i: number) => void;
  onLeave: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "6px 14px",
        justifyContent: "center",
        marginTop: "6px",
      }}
    >
      {entries.map((entry, idx) => {
        const active = hoveredIndex === null || hoveredIndex === idx;
        return (
          <div
            key={entry.name}
            onMouseEnter={() => onHover(idx)}
            onMouseLeave={onLeave}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "10.5px",
              fontFamily: "var(--font-jetbrains-mono)",
              color: active ? "var(--text)" : "var(--text-faint)",
              opacity: active ? 1 : 0.45,
              cursor: "pointer",
              transition:
                "opacity 220ms cubic-bezier(0.22,1,0.36,1), color 220ms ease",
            }}
          >
            <span
              style={{
                width: "9px",
                height: "9px",
                borderRadius: "2.5px",
                background: entry.color,
                transform: hoveredIndex === idx ? "scale(1.25)" : "scale(1)",
                transition: "transform 220ms cubic-bezier(0.22,1,0.36,1)",
                display: "inline-block",
              }}
            />
            {entry.name}
            <span style={{ color: "var(--text-faint)" }}>{entry.value}</span>
          </div>
        );
      })}
    </div>
  );
}

function DonutCenterLabel({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${value}-${label}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "24px",
            fontWeight: 700,
            color: "var(--text)",
            textAlign: "center",
          }}
        >
          {value}
          <div
            style={{
              fontSize: "10px",
              fontWeight: 400,
              color: "var(--text-faint)",
              marginTop: "2px",
            }}
          >
            {label}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function getCFRatingColor(rating: number): string {
  if (rating === 0) return "var(--rating-0)";
  if (rating == 800) return "var(--rating-800)";
  if (rating == 1000) return "var(--rating-1000)";
  if (rating == 1100) return "var(--rating-1100)";
  if (rating == 1200) return "var(--rating-1200)";
  if (rating == 1300) return "var(--rating-1300)";
  if (rating == 1400) return "var(--rating-1400)";
  if (rating == 1500) return "var(--rating-1500)";
  if (rating == 1600) return "var(--rating-1600)";
  if (rating == 1700) return "var(--rating-1700)";
  if (rating == 1900) return "var(--rating-1900)";
  return "var(--rating-2000)";
}

export default function PlatformSection(props: PlatformSectionProps) {
  const { platform, data, userId } = props;
  const isLC = platform === "leetcode";
  const accentColor = isLC ? "var(--lc)" : "var(--cf)";

  const lcDifficulty = useMemo(() => {
    if (!isLC) return [];
    const qs = (data as LeetCodeSlice)?.leetCodeQuestionStats ?? {};
    const easy = qs.easy ?? 0;
    const medium = qs.medium ?? 0;
    const hard = qs.hard ?? 0;
    return [
      { name: "Easy", value: easy, color: "var(--lc-easy)" },
      { name: "Medium", value: medium, color: "var(--lc-medium)" },
      { name: "Hard", value: hard, color: "var(--lc-hard)" },
    ];
  }, [data, isLC]);

  const lcTotal = useMemo(
    () => lcDifficulty.reduce((s, d) => s + d.value, 0),
    [lcDifficulty],
  );
  const [hoveredLC, setHoveredLC] = useState<number | null>(null);

  const topicEntries = useMemo(() => {
    const stats = data?.topicStats ?? {};
    if (Object.keys(stats).length === 0) return [];
    return Object.entries(stats)
      .sort(([, a], [, b]) => b - a)
      .map(([name, value]) => ({ name: name ?? "", value: value ?? 0 }));
  }, [data?.topicStats]);

  const [showAllTopics, setShowAllTopics] = useState(false);
  const displayedTopics = showAllTopics
    ? topicEntries
    : topicEntries.slice(0, 10);

  const cfBuckets = useMemo(() => {
    if (isLC) return [];
    const stats = (data as CodeforcesSlice)?.codeForcesQuestionStats ?? [];
    return stats
      .slice()
      .sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0))
      .map((b) => {
        const rating = b.rating ?? 0;
        const label = rating === 0 ? "Unrated" : `${rating}`;
        return {
          name: label,
          value: b.solvedCount ?? 0,
          total: b.total ?? 0,
          color: getCFRatingColor(rating),
        };
      });
  }, [data, isLC]);

  const cfTotal = useMemo(
    () => cfBuckets.reduce((s, d) => s + d.value, 0),
    [cfBuckets],
  );
  const [hoveredCF, setHoveredCF] = useState<number | null>(null);

  const [hoveredTopic, setHoveredTopic] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const topicTotal = useMemo(
    () => topicEntries.reduce((s, d) => s + d.value, 0),
    [topicEntries],
  );

  const topicNameShow = (topic: string) => {
    const len = 12;
    if (topic.length >= len + 3) {
      const newStr = topic.substring(0, len) + "...";
      return newStr;
    } else {
      return topic;
    }
  };

  const streakStats = data?.streakStats ?? { maxStreak: 0, totalActiveDays: 0 };

  return (
    <div>
      {/* Submission Heatmap */}
      <div
        className="card stack-gap"
        style={{
          backgroundColor: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          padding: "20px 22px",
          marginTop: "16px",
        }}
      >
        <SubmissionHeatmap
          {...(isLC
            ? { leetcode: data?.dailySubmissionActivity }
            : { codeforces: data?.dailySubmissionActivity })}
        />
      </div>

      {/* Rating + Difficulty / Progress */}
      <div
        className="pt-3"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}
      >
        <SinglePlatformRatingTimelineChart
          platform={platform}
          data={data}
          height={200}
        />

        {/* LC difficulty donut or CF progress bars */}
        <div
          className="card"
          style={{
            //backgroundColor: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "20px 22px",
            boxShadow: "none",
            transition:
              "border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor =
              "var(--border-soft, var(--border))";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "var(--shadow-lg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          {isLC ? (
            <>
              <h3
                style={{
                  fontFamily: "var(--font-space-grotesk)",
                  fontSize: "15px",
                  fontWeight: 600,
                  margin: "0 0 14px",
                  color: "var(--text)",
                }}
              >
                Difficulty split
              </h3>
              <div style={{ height: "200px", position: "relative" }}>
                <DonutChart
                  data={lcDifficulty}
                  hoveredIndex={hoveredLC}
                  onHover={setHoveredLC}
                  onLeave={() => setHoveredLC(null)}
                />
                <DonutCenterLabel
                  value={
                    hoveredLC !== null ? lcDifficulty[hoveredLC].value : lcTotal
                  }
                  label={
                    hoveredLC !== null ? lcDifficulty[hoveredLC].name : "solved"
                  }
                />
              </div>
              <SyncedLegend
                entries={lcDifficulty}
                hoveredIndex={hoveredLC}
                onHover={setHoveredLC}
                onLeave={() => setHoveredLC(null)}
              />
            </>
          ) : (
            <>
              <h3
                style={{
                  fontFamily: "var(--font-space-grotesk)",
                  fontSize: "15px",
                  fontWeight: 600,
                  margin: "0 0 14px",
                  color: "var(--text)",
                }}
              >
                Difficulty split
              </h3>
              <div style={{ height: "200px", position: "relative" }}>
                {cfBuckets.length > 0 ? (
                  <DonutChart
                    data={cfBuckets}
                    hoveredIndex={hoveredCF}
                    onHover={setHoveredCF}
                    onLeave={() => setHoveredCF(null)}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "var(--text-faint)",
                      fontSize: "12px",
                      fontFamily: "var(--font-jetbrains-mono)",
                    }}
                  >
                    No rating bucket data
                  </div>
                )}
                {cfBuckets.length > 0 && (
                  <DonutCenterLabel
                    value={
                      hoveredCF !== null ? cfBuckets[hoveredCF].value : cfTotal
                    }
                    label={
                      hoveredCF !== null ? cfBuckets[hoveredCF].name : "solved"
                    }
                  />
                )}
              </div>
              {cfBuckets.length > 0 && (
                <SyncedLegend
                  entries={cfBuckets}
                  hoveredIndex={hoveredCF}
                  onHover={setHoveredCF}
                  onLeave={() => setHoveredCF(null)}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Topic Chart + Streak */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginTop: "16px",
        }}
      >
        <div
          className="card"
          style={{
            //backgroundColor: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "20px 22px",
            boxShadow: "none",
            transition:
              "border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor =
              "var(--border-soft, var(--border))";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "var(--shadow-lg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "14px",
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-space-grotesk)",
                fontSize: "15px",
                fontWeight: 600,
                margin: 0,
                color: "var(--text)",
              }}
            >
              Top topics
            </h3>
            {topicEntries.length > 10 && (
              <button
                onClick={() => setShowAllTopics(!showAllTopics)}
                style={{
                  fontSize: "11px",
                  fontFamily: "var(--font-jetbrains-mono)",
                  color: "var(--text-dim)",
                  background: "none",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  padding: "3px 8px",
                  cursor: "pointer",
                }}
              >
                {showAllTopics
                  ? "Show Top 10"
                  : `Show All (${topicEntries.length})`}
              </button>
            )}
          </div>
          <div
            style={{
              height: Math.max(200, displayedTopics.length * 24),
              position: "relative",
            }}
            onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
          >
            {topicEntries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={displayedTopics}
                  layout="vertical"
                  barSize={14}
                  onMouseLeave={() => setHoveredTopic(null)}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-soft)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{
                      fontSize: 10,
                      fill: "var(--text-faint)",
                      fontFamily: "var(--font-jetbrains-mono)",
                    }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={(tickProps) => {
                      const { x, y, payload, index } = tickProps;
                      const isHovered = hoveredTopic === index;
                      return (
                        <g>
                          <text
                            x={x}
                            y={y}
                            fill={isHovered ? "var(--text)" : "var(--text-dim)"}
                            fontFamily="var(--font-jetbrains-mono)"
                            fontSize={10.5}
                            textAnchor="end"
                            style={{
                              cursor: "pointer",
                              transition:
                                "fill 220ms cubic-bezier(0.22,1,0.36,1)",
                            }}
                          >
                            {topicNameShow(payload.value)}
                          </text>
                          <rect
                            x={0}
                            y={y}
                            width={110}
                            height={24}
                            fill="transparent"
                            style={{ cursor: "pointer" }}
                            onMouseEnter={() => setHoveredTopic(index)}
                            onMouseLeave={() => setHoveredTopic(null)}
                          />
                        </g>
                      );
                    }}
                    width={100}
                    interval={0}
                  />
                  <Bar
                    dataKey="value"
                    shape={(props) => (
                      <TopicBar
                        {...props}
                        accentColor={accentColor}
                        hoveredTopic={hoveredTopic}
                        onHover={setHoveredTopic}
                        onLeave={() => setHoveredTopic(null)}
                      />
                    )}
                    radius={[0, 5, 5, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "var(--text-faint)",
                  fontSize: "12px",
                  fontFamily: "var(--font-jetbrains-mono)",
                }}
              >
                No topic data
              </div>
            )}
          </div>
        </div>

        {topicEntries.length > 0 && (
          <motion.div
            animate={{
              x: mousePos.x + 14,
              y: mousePos.y + (hoveredTopic !== null ? -10 : -7),
              opacity: hoveredTopic !== null ? 1 : 0,
            }}
            transition={{
              x: { type: "spring", damping: 25, stiffness: 300, mass: 0.5 },
              y: { type: "spring", damping: 25, stiffness: 300, mass: 0.5 },
              opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{
              position: "fixed",
              left: 0,
              top: 0,
              ...TOOLTIP_STYLE,
              padding: "7px 11px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
              pointerEvents: "none",
              zIndex: 9999,
              maxWidth: 260,
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: "var(--text)",
                marginBottom: 1,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {hoveredTopic !== null ? displayedTopics[hoveredTopic]?.name : ""}
            </div>
            <div style={{ color: "var(--text-dim)", fontSize: 10.5 }}>
              {hoveredTopic !== null ? displayedTopics[hoveredTopic]?.value : 0}{" "}
              solved
            </div>
            <div
              style={{
                color: accentColor,
                fontSize: 10,
                marginTop: 1,
                fontWeight: 500,
              }}
            >
              {hoveredTopic !== null && topicTotal > 0
                ? (
                    (displayedTopics[hoveredTopic]?.value / topicTotal) *
                    100
                  ).toFixed(1)
                : "0"}
              % of topics
            </div>
          </motion.div>
        )}

        {/* Streak card */}
        <div
          className="card streak-card"
          // style={{
          //   // backgroundColor: "var(--panel)",
          //   border: "1px solid var(--border)",
          //   borderRadius: "14px",
          //   padding: "20px 22px",
          //   display: "flex",
          //   gap: "22px",
          //   alignItems: "center",
          // }}
          style={{
            //backgroundColor: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "20px 22px",
            boxShadow: "none",
            display: "flex",
            gap: "22px",
            alignItems: "center",
            transition:
              "border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor =
              "var(--border-soft, var(--border))";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "var(--shadow-lg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <StreakBlock
            value={streakStats.maxStreak}
            label="max streak (days)"
            color={accentColor}
          />
          <div
            style={{
              width: "1px",
              height: "40px",
              backgroundColor: "var(--border)",
            }}
          />
          <StreakBlock
            value={streakStats.totalActiveDays}
            label="total active days"
            color={accentColor}
          />
        </div>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TopicBar(props: any) {
  const {
    x,
    y,
    width,
    height,
    index,
    accentColor,
    hoveredTopic,
    onHover,
    onLeave,
  } = props;
  const isHovered = hoveredTopic === index;
  const isDimmed = hoveredTopic !== null && !isHovered;

  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={accentColor}
      initial={false}
      animate={{ opacity: isDimmed ? 0.25 : 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      rx={5}
      cursor="pointer"
      onMouseEnter={() => onHover(index)}
      onMouseLeave={onLeave}
    />
  );
}

function StreakBlock({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) {
  const count = useCountUp(value);
  return (
    <div>
      <div
        style={{
          fontFamily: "var(--font-jetbrains-mono)",
          fontWeight: 700,
          fontSize: "34px",
          color,
        }}
      >
        <CountUp end={value} duration={1} />
      </div>
      <div
        style={{
          fontSize: "12px",
          color: "var(--text-faint)",
          fontFamily: "var(--font-jetbrains-mono)",
        }}
      >
        {label}
      </div>
    </div>
  );
}
