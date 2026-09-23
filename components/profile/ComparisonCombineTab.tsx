"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { UserData } from "@/lib/profile/types";
import { normalizeTopics } from "@/lib/profile/topicNormalization";
import CombineRatingTimelineChart from "./CombineRatingtimelinechart";
import SubmissionHeatmap from "./SubmissionHeatmap";

interface ComparisonCombineTabProps {
  data: UserData;
}

// ---- Custom donut, built with plain SVG paths ------------------------
// Recharts' activeShape is mounted/unmounted internally, so it can only
// ever animate *in* — there's no exit transition, which is why hovering
// away used to snap back instantly. Drawing the slices ourselves means
// the hover state is just a CSS transform/opacity, which the browser
// tweens smoothly in both directions for free.

interface DonutSlice {
  name: string;
  value: number;
  color: string;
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

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "11px",
  fontFamily: "var(--font-jetbrains-mono)",
  color: "white",
};

// Custom legend that stays in sync with pie hover state in both directions:
// hovering a slice highlights its row, hovering a row highlights its slice.
interface LegendEntry {
  name: string;
  color: string;
  value: number;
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

// Center label that fades / rises smoothly whenever the hovered slice changes.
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

export default function ComparisonCombineTab({
  data,
}: ComparisonCombineTabProps) {
  const { leetcode, codeforces } = data;

  const radarData = useMemo(
    () => normalizeTopics(leetcode?.topicStats, codeforces?.topicStats),
    [leetcode?.topicStats, codeforces?.topicStats],
  );

  const footprintData = useMemo(
    () => [
      {
        metric: "Contests Attended",
        LeetCode: leetcode?.leetcodeContestStats?.contestAttend ?? 0,
        Codeforces: codeforces?.codeforcesContestStats?.contestsAttended ?? 0,
      },
      {
        metric: "Current Rating (÷10)",
        LeetCode:
          Math.round(
            (leetcode?.leetcodeContestStats?.contestRating ?? 0) / 10,
          ) * 10,
        Codeforces:
          Math.round(
            (codeforces?.codeforcesContestStats?.currentRating ?? 0) / 10,
          ) * 10,
      },
    ],
    [leetcode, codeforces],
  );

  const contestAttendanceData = useMemo(
    () => [
      {
        name: "LeetCode",
        contests: leetcode?.leetcodeContestStats?.contestAttend ?? 0,
      },
      {
        name: "Codeforces",
        contests: codeforces?.codeforcesContestStats?.contestsAttended ?? 0,
      },
    ],
    [leetcode, codeforces],
  );

  const timelineData = useMemo(() => {
    const lc = (leetcode?.leetcodeContestsHistory ?? [])
      .filter((c) => c.startTime > 0)
      .map((c) => ({
        x: c.startTime,
        lcRating: Math.round(c.rating),
        cfRating: null as number | null,
      }));
    const cf = (codeforces?.codeforcesContestsHistory ?? [])
      .filter((c) => c.ratingUpdateTimeSeconds > 0)
      .map((c) => ({
        x: c.ratingUpdateTimeSeconds * 1000,
        lcRating: null as number | null,
        cfRating: c.newRating,
      }));
    const all = [...lc, ...cf].sort((a, b) => a.x - b.x);
    let lastLc: number | null = null;
    let lastCf: number | null = null;
    for (const pt of all) {
      if (pt.lcRating !== null) lastLc = pt.lcRating;
      else pt.lcRating = lastLc;
      if (pt.cfRating !== null) lastCf = pt.cfRating;
      else pt.cfRating = lastCf;
    }
    return all;
  }, [
    leetcode?.leetcodeContestsHistory,
    codeforces?.codeforcesContestsHistory,
  ]);

  const lcDifficulty = useMemo(() => {
    const {
      easy = 0,
      medium = 0,
      hard = 0,
    } = leetcode?.leetCodeQuestionStats ?? {};
    return [
      { name: "Easy", value: easy, color: "var(--lc-easy)" },
      { name: "Medium", value: medium, color: "var(--lc-medium)" },
      { name: "Hard", value: hard, color: "var(--lc-hard)" },
    ];
  }, [leetcode?.leetCodeQuestionStats]);

  const lcTotal = useMemo(
    () => lcDifficulty.reduce((s, d) => s + d.value, 0),
    [lcDifficulty],
  );

  const [hoveredLC, setHoveredLC] = useState<number | null>(null);

  const cfBuckets = useMemo(() => {
    const cfStats = codeforces?.codeForcesQuestionStats ?? [];
    if (!cfStats.length) return [];
    return cfStats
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
  }, [codeforces?.codeForcesQuestionStats]);

  const cfTotal = useMemo(
    () => cfBuckets.reduce((s, d) => s + d.value, 0),
    [cfBuckets],
  );

  const [hoveredCF, setHoveredCF] = useState<number | null>(null);
  const [hoveredContestAtt, setHoveredContestAtt] = useState<string | null>(
    null,
  );

  const renderContestTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const entry = payload[0].payload;
    const color = entry.name === "LeetCode" ? "var(--lc)" : "var(--cf)";
    return (
      <div
        style={{
          ...TOOLTIP_STYLE,
          padding: "8px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "11px",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: color,
              display: "inline-block",
            }}
          />
          <span
            style={{ fontWeight: 600 }}
            className="text-black dark:text-amber-50"
          >
            {entry.name}
          </span>
        </div>
        <div style={{ fontSize: "11px", color: "var(--text-faint)" }}>
          <span
            style={{
              fontWeight: 700,
              color: "var(--text)",
              fontSize: "13px",
            }}
          >
            {entry.contests}
          </span>{" "}
          contests attended
        </div>
      </div>
    );
  };

  if (radarData.length === 0) {
    return (
      <div
        className="py-12 text-center"
        style={{
          fontSize: "13px",
          color: "var(--text-faint)",
          fontFamily: "var(--font-jetbrains-mono)",
        }}
      >
        Insufficient topic data to compare platforms.
      </div>
    );
  }

  // const accentColor = isLC ? "var(--lc)" : "var(--cf)";

  return (
    <div>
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
          leetcode={data.leetcode?.dailySubmissionActivity}
          codeforces={data.codeforces?.dailySubmissionActivity}
        />
      </div>

      {/* Row 1: Radar + Footprint */}
      {/* <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: "16px",
        }}
      >
        <Card
          title="Topic focus"
          subtitle="share of tagged submissions, per platform"
        >
          <div style={{ height: "260px", position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border-soft)" />
                <PolarAngleAxis
                  dataKey="topic"
                  tick={{
                    fontSize: 10.5,
                    fill: "var(--text-dim)",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                />
                <PolarRadiusAxis tick={false} axisLine={false} />
                <Radar
                  name="LeetCode"
                  dataKey="lcPct"
                  stroke="var(--lc)"
                  fill="var(--lc)"
                  fillOpacity={0.12}
                  strokeWidth={2}
                  animationDuration={600}
                  animationEasing="ease-out"
                />
                <Radar
                  name="Codeforces"
                  dataKey="cfPct"
                  stroke="var(--cf)"
                  fill="var(--cf)"
                  fillOpacity={0.12}
                  strokeWidth={2}
                  animationDuration={600}
                  animationEasing="ease-out"
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown) => `${Number(v).toFixed(1)}%`}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: "11px",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Contest footprint" subtitle="rating vs. attendance">
          <div style={{ height: "260px", position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={footprintData} layout="vertical" barSize={26}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-soft)"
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
                  dataKey="metric"
                  tick={{
                    fontSize: 10,
                    fill: "var(--text-dim)",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                  width={110}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: "var(--border-soft)", opacity: 0.3 }}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: "11px",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                />
                <Bar
                  dataKey="LeetCode"
                  fill="var(--lc)"
                  radius={[6, 6, 0, 0]}
                  animationDuration={500}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="Codeforces"
                  fill="var(--cf)"
                  radius={[6, 6, 0, 0]}
                  animationDuration={500}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div> */}

      {/* Row 2: Combined rating timeline */}
      <div className="pt-3">
        <Card
          title="Contest rating"
          subtitle="both platforms, real dates, independent scales"
          className="hover:shadow-2xl hover:shadow-white"
        >
          <CombineRatingTimelineChart data={data} />
        </Card>
      </div>

      {/* Row 3: LC Difficulty + CF Buckets */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "16px",
          marginTop: "16px",
        }}
      >
        <Card title="LeetCode — difficulty" subtitle="easy / medium / hard">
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
        </Card>
        <Card title="Contest attendance" className="my-auto" subtitle="">
          <div
            style={{ height: "200px", position: "relative" }}
            className="my-auto "
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contestAttendanceData} barSize={40}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-soft)"
                />
                <XAxis
                  type="category"
                  dataKey="name"
                  tick={{
                    fontSize: 10,
                    fill: "var(--text-dim)",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                  // tickLine={false}
                />
                <YAxis
                  type="number"
                  tick={{
                    fontSize: 10,
                    fill: "var(--text-faint)",
                    fontFamily: "var(--font-jetbrains-mono)",
                  }}
                  hide
                />
                <Tooltip
                  content={renderContestTooltip}
                  cursor={{ fill: "var(--border-soft)", opacity: 0.3 }}
                  shared={false}
                />
                <Bar
                  dataKey="contests"
                  radius={[6, 6, 0, 0]}
                  animationDuration={500}
                  animationEasing="ease-out"
                  shape={(props: any) => {
                    const { x, y, width, height, index } = props;
                    const entry = contestAttendanceData[index];
                    const active =
                      hoveredContestAtt === null ||
                      hoveredContestAtt === entry.name;
                    const dimmed = hoveredContestAtt !== null && !active;
                    const color =
                      entry.name === "LeetCode" ? "var(--lc)" : "var(--cf)";
                    return (
                      <motion.rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill={color}
                        rx={6}
                        ry={6}
                        animate={{ opacity: dimmed ? 0.28 : 1 }}
                        transition={{
                          duration: 0.32,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ cursor: "pointer" }}
                        onMouseEnter={() => setHoveredContestAtt(entry.name)}
                        onMouseLeave={() => setHoveredContestAtt(null)}
                      />
                    );
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card
          title="Codeforces — by problem rating"
          subtitle="800 / 900 / 1000 ..."
        >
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
        </Card>
      </div>
    </div>
  );
}

function Card({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`card ${className}`}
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
        e.currentTarget.style.borderColor = "var(--border-soft, var(--border))";
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.boxShadow = "var(--shadow-lg)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <h3
        style={{
          fontFamily: "var(--font-space-grotesk)",
          fontSize: "15px",
          fontWeight: 600,
          margin: "0 0 14px",
          color: "var(--text)",
        }}
      >
        {title}{" "}
        <span
          style={{
            color: "var(--text-faint)",
            fontFamily: "var(--font-jetbrains-mono)",
            fontWeight: 400,
            fontSize: "12px",
          }}
        >
          — {subtitle}
        </span>
      </h3>
      {children}
    </div>
  );
}
