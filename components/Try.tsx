"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { UserDetails } from "@/types/UserDetailsType";
import { UserDataType } from "@/types/UserDataType";

// ─── Types ────────────────────────────────────────────────────────────────────
interface CFQuestionStat { rating: number; solvedCount: number; total: number; }
interface RatingPoint { ts: number; rating: number; label: string; }
interface TooltipState { visible: boolean; x: number; y: number; content: React.ReactNode; }

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function fmtDateShort(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}
function fmtTime(s: number) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}m ${sec}s`;
}
function totalCFSolved(stats: CFQuestionStat[]) {
  return stats?.[0]?.total ?? 0;
}

// ─── Floating Tooltip ─────────────────────────────────────────────────────────
function ChartTooltip({ tooltip }: { tooltip: TooltipState }) {
  if (!tooltip.visible) return null;
  return (
    <div
      className="fixed z-[9999] pointer-events-none"
      style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
    >
      <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] rounded-lg px-2.5 py-1.5 shadow-xl border border-zinc-700 dark:border-zinc-300 whitespace-nowrap">
        {tooltip.content}
      </div>
    </div>
  );
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, highlight }: { label: string; value: string | number; sub?: string; highlight?: "amber" | "violet" | "emerald" }) {
  const hl = { amber: "ring-2 ring-amber-400/40 bg-amber-50 dark:bg-amber-900/20", violet: "ring-2 ring-violet-400/40 bg-violet-50 dark:bg-violet-900/20", emerald: "ring-2 ring-emerald-400/40 bg-emerald-50 dark:bg-emerald-900/20" };
  return (
    <div className={`rounded-xl p-3.5 border border-zinc-200/60 dark:border-zinc-700/40 transition-all ${highlight ? hl[highlight] : "bg-zinc-50 dark:bg-zinc-800/60"}`}>
      <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mb-1">{label}</div>
      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{value}</div>
      {sub && <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function BarRow({ label, count, max, color, labelClass = "" }: { label: string; count: number; max: number; color: string; labelClass?: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className="flex items-center gap-2 mb-1.5 group" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <span className={`text-xs w-24 shrink-0 truncate ${labelClass}`}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.round((count / max) * 100)}%`, background: color, opacity: hovered ? 1 : 0.85 }} />
      </div>
      <span className={`text-xs font-semibold min-w-[22px] text-right transition-colors ${hovered ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-800 dark:text-zinc-200"}`}>{count}</span>
    </div>
  );
}

function ContestRow({ name, date, rank, delta, rating }: { name: string; date: string; rank: number; delta: number; rating: number }) {
  const up = delta >= 0;
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg mb-2 border border-zinc-200/40 dark:border-zinc-700/30">
      <div>
        <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">{name}</div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{date}</div>
      </div>
      <div className="flex items-center gap-4 text-right">
        <div>
          <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">#{rank.toLocaleString()}</div>
          <div className="text-[11px] text-zinc-400">rank</div>
        </div>
        <div className={`text-sm font-bold ${up ? "text-emerald-500" : "text-red-500"}`}>{up ? "+" : ""}{delta}</div>
        <div className="text-xs text-zinc-400">{rating}</div>
      </div>
    </div>
  );
}

// ─── SparkLine with hover tooltip ─────────────────────────────────────────────
function SparkLine({ values, color }: { values: number[]; color: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const W = 260, H = 60, pad = 6;

  const pts = values.map((v, i) => ({
    x: pad + (i / (values.length - 1)) * (W - 2 * pad),
    y: H - pad - ((v - min) / range) * (H - 2 * pad),
    v,
  }));

  const polyPts = pts.map(p => `${p.x},${p.y}`).join(" ");
  const area = `M${pts[0].x},${pts[0].y} L${polyPts.slice(polyPts.indexOf(" ") + 1)} L${pts[pts.length - 1].x},${H} L${pts[0].x},${H} Z`;
  const uid = color.replace("#", "");

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = W / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;
    let closest = 0, closestDist = Infinity;
    pts.forEach((p, i) => { const d = Math.abs(p.x - mx); if (d < closestDist) { closestDist = d; closest = i; } });
    setActiveIdx(closest);
    setTooltip({ visible: true, x: e.clientX, y: e.clientY, content: <span>Rating: <strong>{pts[closest].v}</strong></span> });
  };

  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-16 cursor-crosshair"
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { setTooltip(t => ({ ...t, visible: false })); setActiveIdx(null); }}>
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#g${uid})`} />
        <polyline points={polyPts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={activeIdx === i ? 4.5 : 2.5} fill={color}
            style={{ transition: "r 0.12s ease" }} />
        ))}
        {activeIdx !== null && (
          <>
            <line x1={pts[activeIdx].x} y1={pad} x2={pts[activeIdx].x} y2={H - pad}
              stroke={color} strokeWidth="1" strokeDasharray="3 2" opacity="0.5" />
            <rect x={pts[activeIdx].x - 20} y={pts[activeIdx].y - 16} width={40} height={14} rx="3"
              fill={color} opacity="0.92" />
            <text x={pts[activeIdx].x} y={pts[activeIdx].y - 6} textAnchor="middle"
              style={{ fontSize: 8, fill: "#fff", fontWeight: 700 }}>{pts[activeIdx].v}</text>
          </>
        )}
      </svg>
    </>
  );
}

// ─── Heatmap ──────────────────────────────────────────────────────────────────
function Heatmap({ activity, palette }: { activity: Record<string, number>; palette: string[] }) {
  const vals = Object.values(activity);
  const max = Math.max(...vals, 1);
  const keys = Object.keys(activity).sort();
  const cells = Array.from({ length: 182 }, (_, i) => {
    const key = keys[i % keys.length];
    const v = key ? activity[key] || 0 : 0;
    const ts = key ? parseInt(key) * 1000 : 0;
    const lvl = v === 0 ? 0 : v < max * 0.25 ? 1 : v < max * 0.5 ? 2 : v < max * 0.75 ? 3 : 4;
    return { lvl, v, ts, key };
  });

  return (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: "repeat(26, 1fr)" }}>
      {cells.map((cell, i) => (
        <div key={i} className="group relative aspect-square rounded-[2px] cursor-pointer transition-transform hover:scale-125 hover:z-10"
          style={{ background: palette[cell.lvl] }}
          title={cell.v > 0 ? `${cell.v} submission${cell.v !== 1 ? "s" : ""}${cell.ts ? " · " + new Date(cell.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}` : "No activity"} />
      ))}
    </div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ lc, cf }: { lc: number; cf: number }) {
  const [hovered, setHovered] = useState<"lc" | "cf" | null>(null);
  const total = lc + cf;
  const r = 40, c = 50, circ = 2 * Math.PI * r;
  const lcDash = ((lc / total)) * circ;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx={c} cy={c} r={r} fill="none" stroke="#8B5CF6" strokeWidth={hovered === "cf" ? 20 : 18}
        style={{ transition: "stroke-width 0.2s" }} className="cursor-pointer"
        onMouseEnter={() => setHovered("cf")} onMouseLeave={() => setHovered(null)} />
      <circle cx={c} cy={c} r={r} fill="none" stroke="#F59E0B" strokeWidth={hovered === "lc" ? 20 : 18}
        strokeDasharray={`${lcDash} ${circ - lcDash}`} strokeLinecap="butt"
        transform={`rotate(-90 ${c} ${c})`} style={{ transition: "stroke-width 0.2s" }} className="cursor-pointer"
        onMouseEnter={() => setHovered("lc")} onMouseLeave={() => setHovered(null)} />
      {hovered ? (
        <>
          <text x={c} y={c - 5} textAnchor="middle" style={{ fontSize: 10, fontWeight: 700, fill: hovered === "lc" ? "#F59E0B" : "#8B5CF6" }}>
            {hovered === "lc" ? lc : cf}
          </text>
          <text x={c} y={c + 8} textAnchor="middle" style={{ fontSize: 6.5, fill: "#71717a" }}>
            {hovered === "lc" ? "LeetCode" : "Codeforces"}
          </text>
        </>
      ) : (
        <>
          <text x={c} y={c - 4} textAnchor="middle" style={{ fontSize: 10, fontWeight: 700, fill: "currentColor" }}>{total}</text>
          <text x={c} y={c + 9} textAnchor="middle" style={{ fontSize: 6, fill: "#a1a1aa" }}>total</text>
        </>
      )}
    </svg>
  );
}

function TabToggle({ tabs, active, onSelect, color = "amber" }: { tabs: { id: string; label: string }[]; active: string; onSelect: (id: string) => void; color?: "amber" | "violet" }) {
  const ac = color === "amber" ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700" : "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700";
  return (
    <div className="flex gap-1.5">
      {tabs.map(t => (
        <button key={t.id} onClick={() => onSelect(t.id)} className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-colors ${active === t.id ? ac : "border-zinc-200 dark:border-zinc-700 text-zinc-500"}`}>{t.label}</button>
      ))}
    </div>
  );
}

function Badge({ text, color }: { text: string; color: "emerald" | "amber" | "violet" | "blue" }) {
  const cls = { emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800", amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800", violet: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 border-violet-200 dark:border-violet-800", blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800" }[color];
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cls}`}>{text}</span>;
}

// ─── Dual Rating Timeline Chart with hover tooltips ───────────────────────────
function DualRatingChart({ userPoints, friendPoints, userColor, friendColor, userName, friendName }: {
  userPoints: RatingPoint[]; friendPoints: RatingPoint[];
  userColor: string; friendColor: string; userName: string; friendName: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });
  const [activeUser, setActiveUser] = useState<number | null>(null);
  const [activeFriend, setActiveFriend] = useState<number | null>(null);

  const allTs = [...userPoints.map(p => p.ts), ...friendPoints.map(p => p.ts)];
  const allR = [...userPoints.map(p => p.rating), ...friendPoints.map(p => p.rating)];
  if (allTs.length < 2) return <div className="text-xs text-zinc-400 text-center py-8 italic">Not enough contest data</div>;

  const minTs = Math.min(...allTs), maxTs = Math.max(...allTs);
  const minR = Math.min(...allR), maxR = Math.max(...allR);
  const tsRange = maxTs - minTs || 1;
  const rRange = maxR - minR || 1;

  const W = 340, H = 150;
  const pL = 44, pR = 10, pT = 14, pB = 34;
  const iW = W - pL - pR, iH = H - pT - pB;

  const tx = (ts: number) => pL + ((ts - minTs) / tsRange) * iW;
  const ty = (r: number) => pT + (1 - (r - minR) / rRange) * iH;

  const sortedUser = [...userPoints].sort((a, b) => a.ts - b.ts);
  const sortedFriend = [...friendPoints].sort((a, b) => a.ts - b.ts);

  const pathStr = (pts: RatingPoint[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${tx(p.ts).toFixed(1)},${ty(p.rating).toFixed(1)}`).join(" ");
  const areaStr = (pts: RatingPoint[]) => {
    if (pts.length === 0) return "";
    const line = pathStr(pts);
    return `${line} L${tx(pts[pts.length - 1].ts).toFixed(1)},${(pT + iH).toFixed(1)} L${tx(pts[0].ts).toFixed(1)},${(pT + iH).toFixed(1)} Z`;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => minR + f * rRange);
  const allSortedTs = [...new Set(allTs)].sort((a, b) => a - b);
  const xTickPicks = [0, Math.floor(allSortedTs.length * 0.33), Math.floor(allSortedTs.length * 0.66), allSortedTs.length - 1].filter((v, i, a) => a.indexOf(v) === i);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = W / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;

    let uClosest = -1, uDist = Infinity;
    sortedUser.forEach((p, i) => { const d = Math.abs(tx(p.ts) - mx); if (d < uDist) { uDist = d; uClosest = i; } });
    let fClosest = -1, fDist = Infinity;
    sortedFriend.forEach((p, i) => { const d = Math.abs(tx(p.ts) - mx); if (d < fDist) { fDist = d; fClosest = i; } });

    const uP = uClosest >= 0 ? sortedUser[uClosest] : null;
    const fP = fClosest >= 0 ? sortedFriend[fClosest] : null;

    setActiveUser(uClosest >= 0 ? uClosest : null);
    setActiveFriend(fClosest >= 0 ? fClosest : null);

    setTooltip({
      visible: true, x: e.clientX, y: e.clientY,
      content: (
        <div className="space-y-1">
          {uP && <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: userColor }} />
            <span className="font-semibold" style={{ color: userColor }}>{userName}</span>
            <span className="font-bold">{uP.rating}</span>
          </div>}
          {fP && <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0 border border-dashed" style={{ borderColor: friendColor }} />
            <span className="font-semibold" style={{ color: friendColor }}>{friendName}</span>
            <span className="font-bold">{fP.rating}</span>
          </div>}
          {uP && <div className="text-[10px] text-zinc-400 pt-0.5 border-t border-zinc-700">{fmtDateShort(uP.ts)}</div>}
        </div>
      ),
    });
  };

  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full cursor-crosshair" style={{ height: 165 }}
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { setTooltip(t => ({ ...t, visible: false })); setActiveUser(null); setActiveFriend(null); }}>
        <defs>
          <linearGradient id={`ug-${userColor.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={userColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={userColor} stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id={`fg-${friendColor.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={friendColor} stopOpacity="0.13" />
            <stop offset="100%" stopColor={friendColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={pL} y1={ty(v)} x2={pL + iW} y2={ty(v)} stroke="#e4e4e7" strokeWidth="0.6" strokeDasharray="3 3" />
            <text x={pL - 4} y={ty(v) + 3.5} textAnchor="end" style={{ fontSize: 7.5, fill: "#a1a1aa" }}>{Math.round(v)}</text>
          </g>
        ))}
        {xTickPicks.map((idx, i) => (
          <text key={i} x={tx(allSortedTs[idx])} y={H - 5} textAnchor="middle" style={{ fontSize: 7.5, fill: "#a1a1aa" }}>{fmtDateShort(allSortedTs[idx])}</text>
        ))}
        <line x1={pL} y1={pT} x2={pL} y2={pT + iH} stroke="#d4d4d8" strokeWidth="1" />
        <line x1={pL} y1={pT + iH} x2={pL + iW} y2={pT + iH} stroke="#d4d4d8" strokeWidth="1" />

        {/* Crosshair */}
        {activeUser !== null && (
          <line x1={tx(sortedUser[activeUser].ts)} y1={pT} x2={tx(sortedUser[activeUser].ts)} y2={pT + iH}
            stroke="#a1a1aa" strokeWidth="1" strokeDasharray="4 2" />
        )}

        {areaStr(sortedFriend) && <path d={areaStr(sortedFriend)} fill={`url(#fg-${friendColor.replace("#", "")})`} />}
        {areaStr(sortedUser) && <path d={areaStr(sortedUser)} fill={`url(#ug-${userColor.replace("#", "")})`} />}

        {sortedFriend.length >= 2 && (
          <polyline points={sortedFriend.map(p => `${tx(p.ts).toFixed(1)},${ty(p.rating).toFixed(1)}`).join(" ")}
            fill="none" stroke={friendColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="5 3" />
        )}
        {sortedFriend.map((p, i) => (
          <circle key={i} cx={tx(p.ts)} cy={ty(p.rating)} r={activeFriend === i ? 5 : 2.8}
            fill={friendColor} opacity="0.85" style={{ transition: "r 0.12s ease" }} />
        ))}

        {sortedUser.length >= 2 && (
          <polyline points={sortedUser.map(p => `${tx(p.ts).toFixed(1)},${ty(p.rating).toFixed(1)}`).join(" ")}
            fill="none" stroke={userColor} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {sortedUser.map((p, i) => (
          <circle key={i} cx={tx(p.ts)} cy={ty(p.rating)} r={activeUser === i ? 5.5 : 3.2}
            fill={userColor} style={{ transition: "r 0.12s ease" }} />
        ))}

        {/* Inline label on hover */}
        {activeUser !== null && (() => {
          const p = sortedUser[activeUser];
          const cx = tx(p.ts), cy = ty(p.rating);
          return (
            <g>
              <rect x={cx - 22} y={cy - 19} width={44} height={14} rx="3" fill={userColor} opacity="0.95" />
              <text x={cx} y={cy - 9} textAnchor="middle" style={{ fontSize: 8.5, fill: "#fff", fontWeight: 700 }}>{p.rating}</text>
            </g>
          );
        })()}
        {activeFriend !== null && (() => {
          const p = sortedFriend[activeFriend];
          const cx = tx(p.ts), cy = ty(p.rating);
          return (
            <g>
              <rect x={cx - 22} y={cy + 5} width={44} height={14} rx="3" fill={friendColor} opacity="0.85" />
              <text x={cx} y={cy + 15} textAnchor="middle" style={{ fontSize: 8.5, fill: "#fff", fontWeight: 700 }}>{p.rating}</text>
            </g>
          );
        })()}
      </svg>
    </>
  );
}

// ─── Grouped Bar Chart with hover tooltips ────────────────────────────────────
function GroupedBarChart({ categories, userValues, friendValues, userColor, friendColor, userName, friendName }: {
  categories: string[]; userValues: number[]; friendValues: number[];
  userColor: string; friendColor: string; userName: string; friendName: string;
}) {
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });
  const [hoveredBar, setHoveredBar] = useState<{ cat: number; who: "u" | "f" } | null>(null);

  const maxVal = Math.max(...userValues, ...friendValues, 1);
  const W = 300, H = 130;
  const pL = 6, pR = 6, pT = 10, pB = 26;
  const iW = W - pL - pR, iH = H - pT - pB;
  const n = categories.length;
  const groupW = iW / n;
  const bW = Math.min(groupW * 0.28, 18);
  const gap = groupW * 0.06;

  const bars = categories.map((cat, i) => {
    const gx = pL + i * groupW + groupW / 2;
    const uH = (userValues[i] / maxVal) * iH;
    const fH = (friendValues[i] / maxVal) * iH;
    const uX = gx - bW - gap / 2;
    const fX = gx + gap / 2;
    const baseY = pT + iH;
    return { cat, i, gx, uH, fH, uX, fX, baseY };
  });

  const handleBarHover = (e: React.MouseEvent, catIdx: number, who: "u" | "f") => {
    const val = who === "u" ? userValues[catIdx] : friendValues[catIdx];
    const name = who === "u" ? userName : friendName;
    const col = who === "u" ? userColor : friendColor;
    setHoveredBar({ cat: catIdx, who });
    setTooltip({
      visible: true, x: e.clientX, y: e.clientY,
      content: (
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: col }} />
          <span className="font-semibold" style={{ color: col }}>{name}</span>
          <span className="text-zinc-300">·</span>
          <span>{categories[catIdx]}</span>
          <span className="font-bold text-white">{val}</span>
        </div>
      ),
    });
  };

  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }} preserveAspectRatio="none"
        onMouseLeave={() => { setTooltip(t => ({ ...t, visible: false })); setHoveredBar(null); }}>
        {[0, 0.5, 1].map((f, i) => (
          <line key={i} x1={pL} y1={pT + (1 - f) * iH} x2={W - pR} y2={pT + (1 - f) * iH}
            stroke="#e4e4e7" strokeWidth="0.5" strokeDasharray="3 3" />
        ))}
        {/* Y axis tick labels */}
        {[0, 0.5, 1].map((f, i) => (
          <text key={i} x={pL - 2} y={pT + (1 - f) * iH + 3} textAnchor="end" style={{ fontSize: 6.5, fill: "#a1a1aa" }}>
            {Math.round(f * maxVal)}
          </text>
        ))}

        {bars.map(({ cat, i, gx, uH, fH, uX, fX, baseY }) => {
          const uHovered = hoveredBar?.cat === i && hoveredBar.who === "u";
          const fHovered = hoveredBar?.cat === i && hoveredBar.who === "f";
          return (
            <g key={cat}>
              {/* User bar */}
              <rect x={uX} y={baseY - uH} width={bW} height={Math.max(uH, 2)} rx="2.5"
                fill={userColor} opacity={uHovered ? 1 : hoveredBar ? 0.5 : 0.88}
                style={{ cursor: "pointer", transition: "opacity 0.15s, y 0.15s, height 0.15s" }}
                onMouseMove={(e) => handleBarHover(e, i, "u")} />
              {/* Friend bar */}
              <rect x={fX} y={baseY - fH} width={bW} height={Math.max(fH, 2)} rx="2.5"
                fill={friendColor} opacity={fHovered ? 1 : hoveredBar ? 0.45 : 0.75}
                style={{ cursor: "pointer", transition: "opacity 0.15s" }}
                onMouseMove={(e) => handleBarHover(e, i, "f")} />

              {/* Value labels above bars (always visible if bar tall enough) */}
              {uH > 14 && (
                <text x={uX + bW / 2} y={baseY - uH - 3} textAnchor="middle"
                  style={{ fontSize: 7, fill: userColor, fontWeight: 700, opacity: uHovered ? 1 : 0.7 }}>{userValues[i]}</text>
              )}
              {fH > 14 && (
                <text x={fX + bW / 2} y={baseY - fH - 3} textAnchor="middle"
                  style={{ fontSize: 7, fill: friendColor, fontWeight: 700, opacity: fHovered ? 1 : 0.7 }}>{friendValues[i]}</text>
              )}

              {/* Highlighted value callout on hover */}
              {uHovered && uH <= 14 && (
                <g>
                  <rect x={uX + bW / 2 - 12} y={baseY - uH - 17} width={24} height={13} rx="3" fill={userColor} />
                  <text x={uX + bW / 2} y={baseY - uH - 8} textAnchor="middle" style={{ fontSize: 8, fill: "#fff", fontWeight: 700 }}>{userValues[i]}</text>
                </g>
              )}
              {fHovered && fH <= 14 && (
                <g>
                  <rect x={fX + bW / 2 - 12} y={baseY - fH - 17} width={24} height={13} rx="3" fill={friendColor} />
                  <text x={fX + bW / 2} y={baseY - fH - 8} textAnchor="middle" style={{ fontSize: 8, fill: "#fff", fontWeight: 700 }}>{friendValues[i]}</text>
                </g>
              )}

              <text x={gx} y={H - 4} textAnchor="middle" style={{ fontSize: 7.5, fill: "#71717a" }}>{cat}</text>
            </g>
          );
        })}

        {/* Legend */}
        <rect x={pL} y={1.5} width={7} height={7} rx="1.5" fill={userColor} opacity="0.88" />
        <text x={pL + 10} y={8} style={{ fontSize: 7, fill: "#71717a" }}>{userName}</text>
        <rect x={pL + 60} y={1.5} width={7} height={7} rx="1.5" fill={friendColor} opacity="0.75" />
        <text x={pL + 70} y={8} style={{ fontSize: 7, fill: "#71717a" }}>{friendName}</text>
      </svg>
    </>
  );
}

// ─── Winner Info Modal ────────────────────────────────────────────────────────
function WinnerInfoModal({ isOpen, onClose, winner, isTie, categories, userName, friendName, userColor, friendColor }: {
  isOpen: boolean; onClose: () => void; winner: string; isTie: boolean;
  categories: { label: string; uVal: number; fVal: number }[];
  userName: string; friendName: string; userColor: string; friendColor: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div ref={ref} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xl p-5 w-full max-w-sm" style={{ animation: "modalIn 0.18s ease-out" }}>
        <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.94) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{isTie ? "🤝 Comparison Breakdown" : `👑 ${winner}'s Advantage`}</div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 w-7 h-7 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="space-y-2.5">
          {categories.map((cat) => {
            const uB = cat.uVal > cat.fVal, fB = cat.fVal > cat.uVal, tied = cat.uVal === cat.fVal;
            const diff = Math.abs(cat.uVal - cat.fVal);
            const pct = Math.round((diff / Math.max(cat.uVal, cat.fVal, 1)) * 100);
            return (
              <div key={cat.label} className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl p-3 border border-zinc-200/50 dark:border-zinc-700/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">{cat.label}</span>
                  {tied ? <Badge text="Tied" color="blue" /> : uB ? <Badge text={`+${diff} for ${userName}`} color="emerald" /> : <Badge text={`+${diff} for ${friendName}`} color="violet" />}
                </div>
                <div className="space-y-1.5">
                  <div>
                    <div className="flex justify-between text-[10px] mb-0.5">
                      <span className="text-zinc-400 font-medium">{userName}</span>
                      <span className={`font-bold ${uB ? "text-emerald-500" : "text-zinc-500"}`}>{cat.uVal.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(cat.uVal / Math.max(cat.uVal, cat.fVal, 1)) * 100}%`, background: userColor, opacity: uB ? 1 : 0.45 }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] mb-0.5">
                      <span className="text-zinc-400 font-medium">{friendName}</span>
                      <span className={`font-bold ${fB ? "text-violet-500" : "text-zinc-500"}`}>{cat.fVal.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(cat.fVal / Math.max(cat.uVal, cat.fVal, 1)) * 100}%`, background: friendColor, opacity: fB ? 1 : 0.45 }} />
                    </div>
                  </div>
                </div>
                {!tied && <div className="text-[10px] text-zinc-400 mt-1.5 text-center">{pct}% advantage · {uB ? userName : friendName} leads</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── empty fallback ───────────────────────────────────────────────────────────
const emptyData = {
  userData: {
    codeforces: {
      codeforcesContestStats: { contestsAttended: 0, bestRank: 0, maxRating: 0, currentRating: 0, currentTitle: "" },
      codeforcesContestsHistory: [{ contestId: 0, contestName: "", handle: "", rank: 0, ratingUpdateTimeSeconds: 0, oldRating: 0, newRating: 0 }],
      topicStats: { "": 0 },
      codeForcesQuestionStats: [{ rating: 0, solvedCount: 0, total: 0 }],
      dailySubmissionActivity: { "": 0 },
      streakStats: { maxStreak: 0, totalActiveDays: 0 },
    },
    leetcode: {
      leetcodeContestStats: { contestAttend: 0, contestRating: 0, contestGlobalRanking: 0, totalParticipants: 0, contestTopPercentage: 0 },
      leetcodeContestsHistory: [{ title: "", startTime: 0, ranking: 0, rating: 0, problemsSolved: 0, totalProblems: 0, finishTimeInSeconds: 0 }],
      topicStats: { "": 0 },
      leetCodeQuestionStats: { total: 0, easy: 0, medium: 0, hard: 0 },
      dailySubmissionActivity: { "": 0 },
      streakStats: { maxStreak: 0, totalActiveDays: 0 },
    },
    userId: "",
  },
};

// ─── Profile Tab ──────────────────────────────────────────────────────────────
function ProfileTab({ data, details, username, avatarUrl }: { data: UserDataType; details: UserDetails; username: string; avatarUrl?: string }) {
  const [contestTab, setContestTab] = useState<"lc" | "cf">("lc");
  const [topicTab, setTopicTab] = useState<"lc" | "cf">("lc");
  const [heatTab, setHeatTab] = useState<"lc" | "cf" | "all">("lc");

  const lc = data.userData.leetcode || emptyData.userData.leetcode;
  const cf = data.userData.codeforces || emptyData.userData.codeforces;
  const lcTotal = lc.leetCodeQuestionStats.total;
  const cfTotal = totalCFSolved(cf.codeForcesQuestionStats);
  const totalSolved = lcTotal + cfTotal;

  const lcTopics = Object.entries(lc.topicStats).sort((a: any, b: any) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ name: k.replace(/_/g, " "), count: v as any }));
  const cfTopics = Object.entries(cf.topicStats).sort((a: any, b: any) => b[1] - a[1]).map(([k, v]) => ({ name: k, count: v as number }));
  const activeTopics = topicTab === "lc" ? lcTopics : cfTopics;
  const topicMax = (activeTopics[0]?.count || 1) as number;

  const greenPal = ["#f4f4f5", "#C0DD97", "#639922", "#3B6D11", "#173404"];
  const purpPal = ["#f4f4f5", "#DDD6FE", "#8B5CF6", "#5B21B6", "#2E1065"];
  const heatActivity = heatTab === "lc" ? lc.dailySubmissionActivity : heatTab === "cf" ? cf.dailySubmissionActivity : { ...lc.dailySubmissionActivity, ...cf.dailySubmissionActivity };
  const heatPal = heatTab === "cf" ? purpPal : greenPal;
  const lcRatings = lc.leetcodeContestsHistory.map(c => c.rating).reverse();
  const cfRatings = cf.codeforcesContestsHistory.map(c => c.newRating);
  const cfQMax = Math.max(...cf.codeForcesQuestionStats.map(s => s.solvedCount), 1);
  const ratingColor: Record<string, string> = { 800: "#94A3B8", 900: "#4ade80", 1000: "#16a34a", 1100: "#3b82f6", 1200: "#2563eb", 1300: "#7c3aed" };

  return (
    <div className="space-y-4">
      {/* Profile Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex gap-4 items-start mb-4">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-2xl font-bold text-amber-600 border-2 border-amber-200 dark:border-amber-800 overflow-hidden">
              {avatarUrl ? <Image src={avatarUrl} width={64} height={64} alt={details.name} className="rounded-full object-cover" /> : <span>{details.name?.[0]?.toUpperCase() || username[0]?.toUpperCase()}</span>}
            </div>
            <div className="absolute inset-[-3px] rounded-full border-2 border-amber-400/60 pointer-events-none" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{details.name || username}</div>
            <div className="text-xs text-zinc-400 mb-2">@{username} · Member since {new Date(details.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</div>
            <div className="flex flex-wrap gap-3 text-xs text-zinc-400 mb-2">
              {details.country && <span>📍 {details.country}</span>}
              {details.college && <span>🎓 {details.college} · {details.branch}</span>}
              <span className="text-emerald-500 font-medium">● Active</span>
            </div>
            {details.bio && <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed max-w-md">{details.bio}</div>}
            <div className="flex flex-wrap gap-2">
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">LeetCode connected</span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400">Codeforces connected</span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">🔥 {lc.streakStats.maxStreak}-day streak</span>
            </div>
          </div>
        </div>
        <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <div className="flex flex-wrap justify-center gap-2">
            {[["GitHub", details.github], ["LinkedIn", details.linkedin], ["Twitter", details.twitter], ["Instagram", details.instagram], ["Email", details.email]].filter(([, h]) => h).map(([plat, handle]) => (
              <a key={plat} href={handle} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
                <span className="font-medium">{plat}</span>
                <span className="text-zinc-400 truncate max-w-[80px]">{handle}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total solved" value={totalSolved} sub="across 2 platforms" />
        <StatCard label="Max streak" value={`${lc.streakStats.maxStreak}d`} sub={`${lc.streakStats.totalActiveDays} active days`} />
        <StatCard label="LC Rating" value={lc.leetcodeContestStats.contestRating || lc.leetcodeContestsHistory[0]?.rating || "—"} sub={`Top ${lc.leetcodeContestStats.contestTopPercentage || "5"}%`} />
        <StatCard label="CF Rating" value={cf.codeforcesContestStats.currentRating || cf.codeforcesContestsHistory[0]?.newRating || "—"} sub={cf.codeforcesContestStats.currentTitle} />
      </div>

      {/* Contest Performance */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Contest Performance</div>
          <TabToggle tabs={[{ id: "lc", label: "LeetCode" }, { id: "cf", label: "Codeforces" }]} active={contestTab} onSelect={(v) => setContestTab(v as "lc" | "cf")} />
        </div>
        {contestTab === "lc" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              <StatCard label="Contests attended" value={lc.leetcodeContestStats.contestAttend || lc.leetcodeContestsHistory.length} sub="biweekly + weekly" />
              <StatCard label="Best rank" value={`#${Math.min(...lc.leetcodeContestsHistory.map(c => c.ranking)).toLocaleString()}`} sub="global" />
              <StatCard label="Best rating" value={Math.max(...lc.leetcodeContestsHistory.map(c => c.rating))} sub={`current: ${lc.leetcodeContestsHistory[0]?.rating || "—"}`} />
            </div>
            <div className="mb-3"><SparkLine values={lcRatings} color="#F59E0B" /></div>
            <div className="text-xs font-medium text-zinc-500 mb-2">Recent contests</div>
            {lc.leetcodeContestsHistory.map((c, i) => { const prev = lc.leetcodeContestsHistory[i + 1]; return <ContestRow key={i} name={c.title} date={fmtDate(c.startTime)} rank={c.ranking} delta={prev ? c.rating - prev.rating : 0} rating={c.rating} />; })}
          </>
        )}
        {contestTab === "cf" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <StatCard label="Contests" value={cf.codeforcesContestStats.contestsAttended || cf.codeforcesContestsHistory.length} sub="Div 2 + Div 3" />
              <StatCard label="Best rank" value={`#${(cf.codeforcesContestStats.bestRank || Math.min(...cf.codeforcesContestsHistory.map(c => c.rank))).toLocaleString()}`} />
              <StatCard label="Max rating" value={cf.codeforcesContestStats.maxRating || Math.max(...cf.codeforcesContestsHistory.map(c => c.newRating))} />
              <StatCard label="Title" value={cf.codeforcesContestStats.currentTitle} sub={`rating: ${cf.codeforcesContestStats.currentRating || cf.codeforcesContestsHistory[0]?.newRating || "—"}`} />
            </div>
            <div className="mb-3"><SparkLine values={cfRatings} color="#8B5CF6" /></div>
            <div className="text-xs font-medium text-zinc-500 mb-2">Recent contests</div>
            {cf.codeforcesContestsHistory.map((c, i) => <ContestRow key={i} name={c.contestName} date={fmtDate(c.ratingUpdateTimeSeconds * 1000)} rank={c.rank} delta={c.newRating - c.oldRating} rating={c.newRating} />)}
          </>
        )}
      </div>

      {/* Difficulty & Topics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Difficulty Breakdown</div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">LeetCode</div>
          <BarRow label="Easy" count={lc.leetCodeQuestionStats.easy} max={lc.leetCodeQuestionStats.total} color="#16a34a" labelClass="text-emerald-600 dark:text-emerald-400 font-medium" />
          <BarRow label="Medium" count={lc.leetCodeQuestionStats.medium} max={lc.leetCodeQuestionStats.total} color="#d97706" labelClass="text-amber-600 dark:text-amber-400 font-medium" />
          <BarRow label="Hard" count={lc.leetCodeQuestionStats.hard} max={lc.leetCodeQuestionStats.total} color="#dc2626" labelClass="text-red-600 dark:text-red-400 font-medium" />
          <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2 mt-4">Codeforces — by rating</div>
          {cf.codeForcesQuestionStats.map(s => <BarRow key={s.rating} label={String(s.rating)} count={s.solvedCount} max={cfQMax} color={ratingColor[s.rating] || "#8B5CF6"} labelClass="text-zinc-500 font-medium" />)}
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Topic Breakdown</div>
            <TabToggle tabs={[{ id: "lc", label: "LC" }, { id: "cf", label: "CF" }]} active={topicTab} onSelect={(v) => setTopicTab(v as "lc" | "cf")} />
          </div>
          {activeTopics.map((t: any) => <BarRow key={t.name} label={t.name} count={t.count} max={topicMax} color={topicTab === "lc" ? "#F59E0B" : "#8B5CF6"} />)}
        </div>
      </div>

      {/* Heatmap */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Solve Activity</div>
          <div className="flex gap-1.5">
            {(["lc", "cf", "all"] as const).map(t => (
              <button key={t} onClick={() => setHeatTab(t)} className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${heatTab === t ? (t === "cf" ? "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700" : "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700") : "border-zinc-200 dark:border-zinc-700 text-zinc-400"}`}>
                {t === "lc" ? "LeetCode" : t === "cf" ? "Codeforces" : "Combined"}
              </button>
            ))}
          </div>
        </div>
        <div className="text-[11px] text-zinc-400 mb-2">Last 6 months — {heatTab === "lc" ? "LeetCode" : heatTab === "cf" ? "Codeforces" : "Combined"}</div>
        <Heatmap activity={heatActivity} palette={heatPal} />
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-[11px] text-zinc-400">Less</span>
          {heatPal.map((c, i) => <div key={i} className="w-2.5 h-2.5 rounded-[2px]" style={{ background: c }} />)}
          <span className="text-[11px] text-zinc-400">More</span>
        </div>
      </div>

      {/* Platform Split + Streak */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Platform Split</div>
          <div className="flex gap-4 mb-3">
            <span className="flex items-center gap-1.5 text-xs text-zinc-500"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />LeetCode {lcTotal}</span>
            <span className="flex items-center gap-1.5 text-xs text-zinc-500"><span className="w-2.5 h-2.5 rounded-sm bg-violet-500 inline-block" />Codeforces {cfTotal}</span>
          </div>
          <div className="w-40 h-40 mx-auto"><DonutChart lc={lcTotal} cf={cfTotal} /></div>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Streak Stats</div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <StatCard label="LC Max Streak" value={`${lc.streakStats.maxStreak}d`} sub={`${lc.streakStats.totalActiveDays} active days`} />
            <StatCard label="CF Max Streak" value={`${cf.streakStats.maxStreak}d`} sub={`${cf.streakStats.totalActiveDays} active days`} />
          </div>
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-2 mt-3">Questions Solved</div>
          <div className="flex gap-3">
            <div className="flex-1 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-center border border-amber-100 dark:border-amber-900/40">
              <div className="text-2xl font-bold text-amber-600">{lcTotal}</div>
              <div className="text-[11px] text-amber-500/80">LeetCode</div>
            </div>
            <div className="flex-1 bg-violet-50 dark:bg-violet-900/20 rounded-xl p-3 text-center border border-violet-100 dark:border-violet-900/40">
              <div className="text-2xl font-bold text-violet-600">{cfTotal}</div>
              <div className="text-[11px] text-violet-500/80">Codeforces</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent LC Contest Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Recent LC Contest Details</div>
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
                <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-2 pr-4 text-zinc-700 dark:text-zinc-300 font-medium max-w-[160px] truncate">{c.title}</td>
                  <td className="py-2 pr-4 text-right text-zinc-600 dark:text-zinc-400">#{c.ranking.toLocaleString()}</td>
                  <td className="py-2 pr-4 text-right text-zinc-600 dark:text-zinc-400">{c.problemsSolved}/{c.totalProblems}</td>
                  <td className="py-2 pr-4 text-right text-zinc-400">{fmtTime(c.finishTimeInSeconds)}</td>
                  <td className="py-2 text-right font-bold text-amber-500">{c.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Comparison Tab ───────────────────────────────────────────────────────────
function ComparisonTab({ userData, friendData, userName, friendName }: {
  userData: UserDataType; friendData: UserDataType; userName: string; friendName: string;
}) {
  const [showModal, setShowModal] = useState(false);

  const ulc = userData.userData?.leetcode || emptyData.userData.leetcode;
  const ucf = userData.userData?.codeforces || emptyData.userData.codeforces;
  const flc = friendData.userData?.leetcode || emptyData.userData.leetcode;
  const fcf = friendData.userData?.codeforces || emptyData.userData.codeforces;

  const uLcRating = ulc.leetcodeContestStats.contestRating || ulc.leetcodeContestsHistory[0]?.rating || 0;
  const fLcRating = flc.leetcodeContestStats.contestRating || flc.leetcodeContestsHistory[0]?.rating || 0;
  const uCfRating = ucf.codeforcesContestStats.currentRating || ucf.codeforcesContestsHistory[0]?.newRating || 0;
  const fCfRating = fcf.codeforcesContestStats.currentRating || fcf.codeforcesContestsHistory[0]?.newRating || 0;
  const uTotal = ulc.leetCodeQuestionStats.total + totalCFSolved(ucf.codeForcesQuestionStats);
  const fTotal = flc.leetCodeQuestionStats.total + totalCFSolved(fcf.codeForcesQuestionStats);
  const uMaxStreak = Math.max(ulc.streakStats.maxStreak, ucf.streakStats.maxStreak);
  const fMaxStreak = Math.max(flc.streakStats.maxStreak, fcf.streakStats.maxStreak);

  const categories = [
    { label: "LC Rating", uVal: uLcRating, fVal: fLcRating },
    { label: "CF Rating", uVal: uCfRating, fVal: fCfRating },
    { label: "Total Solved", uVal: uTotal, fVal: fTotal },
    { label: "Max Streak", uVal: uMaxStreak, fVal: fMaxStreak },
  ];
  const uScore = categories.filter(c => c.uVal > c.fVal).length;
  const fScore = categories.filter(c => c.fVal > c.uVal).length;
  const tieCount = categories.filter(c => c.uVal === c.fVal).length;
  const winner = uScore > fScore ? userName : fScore > uScore ? friendName : "Tie";
  const isUserWinner = winner === userName;
  const isTie = winner === "Tie";

  const uLcPoints: RatingPoint[] = ulc.leetcodeContestsHistory.map(c => ({ ts: c.startTime, rating: c.rating, label: c.title }));
  const fLcPoints: RatingPoint[] = flc.leetcodeContestsHistory.map(c => ({ ts: c.startTime, rating: c.rating, label: c.title }));
  const uCfPoints: RatingPoint[] = ucf.codeforcesContestsHistory.map(c => ({ ts: c.ratingUpdateTimeSeconds * 1000, rating: c.newRating, label: c.contestName }));
  const fCfPoints: RatingPoint[] = fcf.codeforcesContestsHistory.map(c => ({ ts: c.ratingUpdateTimeSeconds * 1000, rating: c.newRating, label: c.contestName }));

  const allCfRatings = Array.from(new Set([...ucf.codeForcesQuestionStats.map(s => s.rating), ...fcf.codeForcesQuestionStats.map(s => s.rating)])).sort((a, b) => a - b);

  const USER_COLOR = "#10b981";
  const FRIEND_COLOR = "#8B5CF6";

  return (
    <div className="space-y-4">
      <WinnerInfoModal isOpen={showModal} onClose={() => setShowModal(false)} winner={winner} isTie={isTie} categories={categories} userName={userName} friendName={friendName} userColor={USER_COLOR} friendColor={FRIEND_COLOR} />

      {/* Overall Winner */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">🏆 Overall Winner</div>
        <div className={`rounded-xl p-4 mb-4 text-center border relative ${isTie ? "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50" : isUserWinner ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20" : "border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-900/20"}`}>
          <button onClick={() => setShowModal(true)} className="absolute top-3 right-3 w-7 h-7 rounded-full border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 hover:shadow-md transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          <div className="text-4xl mb-2">{isTie ? "🤝" : "👑"}</div>
          <div className={`text-2xl font-bold mb-1 ${isTie ? "text-zinc-700 dark:text-zinc-300" : isUserWinner ? "text-emerald-700 dark:text-emerald-400" : "text-violet-700 dark:text-violet-400"}`}>{winner}</div>
          <div className="text-xs text-zinc-400">{isTie ? "It's a tie!" : `Wins ${isUserWinner ? uScore : fScore} of ${categories.length} categories`}{tieCount > 0 && ` · ${tieCount} tied`}</div>
          <div className="text-[10px] text-zinc-400/70 mt-1.5 flex items-center justify-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Click ⓘ for detailed breakdown
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categories.map(cat => {
            const uB = cat.uVal > cat.fVal, fB = cat.fVal > cat.uVal, tie = cat.uVal === cat.fVal;
            return (
              <div key={cat.label} className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl p-3 border border-zinc-200/60 dark:border-zinc-700/40">
                <div className="text-[11px] text-zinc-400 mb-2 font-semibold">{cat.label}</div>
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <div className={`text-lg font-bold ${uB ? "text-emerald-500" : tie ? "text-zinc-500" : "text-zinc-400"}`}>{cat.uVal.toLocaleString()}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{userName}</div>
                    {uB && <Badge text="Better" color="emerald" />}
                  </div>
                  <div className="text-zinc-300 dark:text-zinc-600 text-lg font-light mx-2">vs</div>
                  <div className="text-center flex-1">
                    <div className={`text-lg font-bold ${fB ? "text-violet-500" : tie ? "text-zinc-500" : "text-zinc-400"}`}>{cat.fVal.toLocaleString()}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{friendName}</div>
                    {fB && <Badge text="Better" color="violet" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak Comparison */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-0.5">🔥 Current Streak</div>
        <div className="text-[11px] text-zinc-400 mb-4">Active streaks right now — who's on a roll?</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { platform: "LeetCode", uStreak: ulc.streakStats.maxStreak, fStreak: flc.streakStats.maxStreak, bg: "bg-amber-50/60 dark:bg-amber-900/10", dotColor: "bg-amber-400", label: "⚡ LeetCode" },
            { platform: "Codeforces", uStreak: ucf.streakStats.maxStreak, fStreak: fcf.streakStats.maxStreak, bg: "bg-violet-50/60 dark:bg-violet-900/10", dotColor: "bg-violet-500", label: "⚡ Codeforces" },
          ].map(({ platform, uStreak, fStreak, bg, dotColor, label }) => {
            const total = uStreak + fStreak || 1;
            const uPct = (uStreak / total) * 100;
            const uLeads = uStreak > fStreak, fLeads = fStreak > uStreak;
            return (
              <div key={platform} className={`rounded-xl border border-zinc-200/60 dark:border-zinc-700/40 p-4 ${bg}`}>
                <div className={`text-xs font-semibold mb-3 flex items-center gap-1.5 ${platform === "LeetCode" ? "text-amber-600 dark:text-amber-400" : "text-violet-600 dark:text-violet-400"}`}>
                  <span className={`w-2 h-2 rounded-full inline-block ${dotColor}`} />{label}
                </div>
                <div className="flex gap-3 mb-3">
                  <div className={`flex-1 rounded-lg p-3 text-center border ${uLeads ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800" : "border-zinc-200 bg-white dark:bg-zinc-800/60 dark:border-zinc-700"}`}>
                    <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">{uStreak}<span className="text-sm font-normal text-zinc-400">d</span></div>
                    <div className="text-[10px] text-zinc-400 font-medium mt-0.5 truncate">{userName}</div>
                    {uLeads && <div className="mt-1.5"><Badge text="🔥 Leading" color="emerald" /></div>}
                    {!uLeads && !fLeads && <div className="mt-1.5"><Badge text="Tied" color="blue" /></div>}
                  </div>
                  <div className={`flex-1 rounded-lg p-3 text-center border ${fLeads ? "border-violet-200 bg-violet-50 dark:bg-violet-900/20 dark:border-violet-800" : "border-zinc-200 bg-white dark:bg-zinc-800/60 dark:border-zinc-700"}`}>
                    <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">{fStreak}<span className="text-sm font-normal text-zinc-400">d</span></div>
                    <div className="text-[10px] text-zinc-400 font-medium mt-0.5 truncate">{friendName}</div>
                    {fLeads && <div className="mt-1.5"><Badge text="🔥 Leading" color="violet" /></div>}
                  </div>
                </div>
                <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex">
                  <div className="h-full rounded-l-full transition-all duration-700" style={{ width: `${uPct}%`, background: USER_COLOR }} />
                  <div className="h-full rounded-r-full transition-all duration-700" style={{ width: `${100 - uPct}%`, background: FRIEND_COLOR }} />
                </div>
                <div className="flex justify-between text-[9px] text-zinc-400 mt-1"><span>{userName}</span><span>{friendName}</span></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category-wise with Grouped Bar Charts */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-0.5">📊 Category-wise Comparison</div>
        <div className="text-[11px] text-zinc-400 mb-4">Hover bars to see exact values</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> LeetCode — Difficulty
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 mb-3">
              <GroupedBarChart
                categories={["Easy", "Medium", "Hard"]}
                userValues={[ulc.leetCodeQuestionStats.easy, ulc.leetCodeQuestionStats.medium, ulc.leetCodeQuestionStats.hard]}
                friendValues={[flc.leetCodeQuestionStats.easy, flc.leetCodeQuestionStats.medium, flc.leetCodeQuestionStats.hard]}
                userColor={USER_COLOR} friendColor={FRIEND_COLOR} userName={userName} friendName={friendName}
              />
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                  <th className="pb-1.5 text-left font-semibold">Level</th>
                  <th className="pb-1.5 text-right font-semibold" style={{ color: USER_COLOR }}>{userName}</th>
                  <th className="pb-1.5 text-right font-semibold" style={{ color: FRIEND_COLOR }}>{friendName}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Easy", uVal: ulc.leetCodeQuestionStats.easy, fVal: flc.leetCodeQuestionStats.easy, cls: "text-emerald-600 dark:text-emerald-400" },
                  { label: "Medium", uVal: ulc.leetCodeQuestionStats.medium, fVal: flc.leetCodeQuestionStats.medium, cls: "text-amber-600 dark:text-amber-400" },
                  { label: "Hard", uVal: ulc.leetCodeQuestionStats.hard, fVal: flc.leetCodeQuestionStats.hard, cls: "text-red-600 dark:text-red-400" },
                  { label: "Total", uVal: ulc.leetCodeQuestionStats.total, fVal: flc.leetCodeQuestionStats.total, cls: "font-semibold text-zinc-700 dark:text-zinc-300" },
                ].map(row => (
                  <tr key={row.label} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className={`py-1.5 ${row.cls}`}>{row.label}</td>
                    <td className={`py-1.5 text-right font-bold ${row.uVal > row.fVal ? "text-emerald-500" : "text-zinc-500"}`}>{row.uVal} {row.uVal > row.fVal && "▲"}</td>
                    <td className={`py-1.5 text-right font-bold ${row.fVal > row.uVal ? "text-violet-500" : "text-zinc-500"}`}>{row.fVal} {row.fVal > row.uVal && "▲"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="text-xs font-semibold text-violet-600 dark:text-violet-400 mb-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" /> Codeforces — By Rating
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 mb-3">
              <GroupedBarChart
                categories={allCfRatings.map(r => String(r))}
                userValues={allCfRatings.map(r => ucf.codeForcesQuestionStats.find(s => s.rating === r)?.solvedCount ?? 0)}
                friendValues={allCfRatings.map(r => fcf.codeForcesQuestionStats.find(s => s.rating === r)?.solvedCount ?? 0)}
                userColor={USER_COLOR} friendColor={FRIEND_COLOR} userName={userName} friendName={friendName}
              />
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                  <th className="pb-1.5 text-left font-semibold">Rating</th>
                  <th className="pb-1.5 text-right font-semibold" style={{ color: USER_COLOR }}>{userName}</th>
                  <th className="pb-1.5 text-right font-semibold" style={{ color: FRIEND_COLOR }}>{friendName}</th>
                </tr>
              </thead>
              <tbody>
                {allCfRatings.map(rating => {
                  const uVal = ucf.codeForcesQuestionStats.find(s => s.rating === rating)?.solvedCount ?? 0;
                  const fVal = fcf.codeForcesQuestionStats.find(s => s.rating === rating)?.solvedCount ?? 0;
                  return (
                    <tr key={rating} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                      <td className="py-1.5 text-zinc-500 font-medium">{rating}</td>
                      <td className={`py-1.5 text-right font-bold ${uVal > fVal ? "text-emerald-500" : "text-zinc-500"}`}>{uVal} {uVal > fVal && "▲"}</td>
                      <td className={`py-1.5 text-right font-bold ${fVal > uVal ? "text-violet-500" : "text-zinc-500"}`}>{fVal} {fVal > uVal && "▲"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Contest Rating Timeline */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-0.5">📈 Contest Rating Over Time</div>
        <div className="text-[11px] text-zinc-400 mb-3">Hover the chart to compare ratings at each contest</div>
        <div className="flex gap-5 mb-5 p-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-100 dark:border-zinc-800 w-fit">
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-block w-6 h-0.5 rounded" style={{ background: USER_COLOR }} />
            <span className="font-semibold">{userName}</span>
          </span>
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-block w-6 border-t-2 border-dashed" style={{ borderColor: FRIEND_COLOR }} />
            <span className="font-semibold">{friendName}</span>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            { title: "LeetCode", titleColor: "text-amber-600 dark:text-amber-400", dotColor: "bg-amber-400", uPts: uLcPoints, fPts: fLcPoints, uR: uLcRating, fR: fLcRating },
            { title: "Codeforces", titleColor: "text-violet-600 dark:text-violet-400", dotColor: "bg-violet-500", uPts: uCfPoints, fPts: fCfPoints, uR: uCfRating, fR: fCfRating },
          ].map(({ title, titleColor, dotColor, uPts, fPts, uR, fR }) => (
            <div key={title}>
              <div className={`text-xs font-semibold ${titleColor} mb-2 flex items-center gap-1.5`}>
                <span className={`w-2 h-2 rounded-full ${dotColor} inline-block`} /> {title} Rating
              </div>
              <div className="flex gap-2 mb-3">
                <div className={`flex-1 rounded-lg p-2.5 border text-center ${uR >= fR ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800" : "border-zinc-200 bg-zinc-50 dark:bg-zinc-800/60 dark:border-zinc-700"}`}>
                  <div className="text-[10px] text-zinc-400 mb-0.5">{userName}</div>
                  <div className={`text-lg font-bold ${uR >= fR ? "text-emerald-600" : "text-zinc-500"}`}>{uR || "—"}</div>
                  {uR > fR && <Badge text="↑ Higher" color="emerald" />}
                </div>
                <div className={`flex-1 rounded-lg p-2.5 border text-center ${fR > uR ? "border-violet-200 bg-violet-50 dark:bg-violet-900/20 dark:border-violet-800" : "border-zinc-200 bg-zinc-50 dark:bg-zinc-800/60 dark:border-zinc-700"}`}>
                  <div className="text-[10px] text-zinc-400 mb-0.5">{friendName}</div>
                  <div className={`text-lg font-bold ${fR > uR ? "text-violet-600" : "text-zinc-500"}`}>{fR || "—"}</div>
                  {fR > uR && <Badge text="↑ Higher" color="violet" />}
                </div>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800">
                <DualRatingChart userPoints={uPts} friendPoints={fPts} userColor={USER_COLOR} friendColor={FRIEND_COLOR} userName={userName} friendName={friendName} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contest History Tables */}
      {[
        { title: "📅 LeetCode Contest History", uH: ulc.leetcodeContestsHistory, fH: flc.leetcodeContestsHistory, isLC: true },
        { title: "📅 Codeforces Contest History", uH: ucf.codeforcesContestsHistory, fH: fcf.codeforcesContestsHistory, isLC: false },
      ].map(({ title, uH, fH, isLC }) => (
        <div key={title} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">{title}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([{ label: userName, color: USER_COLOR, history: uH }, { label: friendName, color: FRIEND_COLOR, history: fH }] as const).map(({ label, color, history }) => (
              <div key={label}>
                <div className="text-xs font-semibold mb-2" style={{ color }}>{label}</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                        <th className="pb-2 pr-3 font-semibold">Contest</th>
                        <th className="pb-2 pr-3 font-semibold text-right">Rank</th>
                        <th className="pb-2 font-semibold text-right">Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(history as any[]).map((c: any, i: number) => {
                        const rating = isLC ? c.rating : c.newRating;
                        const prev = (history as any[])[i + 1];
                        const delta = isLC ? (prev ? c.rating - prev.rating : 0) : c.newRating - c.oldRating;
                        const name = isLC ? c.title : c.contestName;
                        const rank = isLC ? c.ranking : c.rank;
                        return (
                          <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                            <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300 font-medium max-w-[120px] truncate">{name}</td>
                            <td className="py-2 pr-3 text-right text-zinc-500">#{rank.toLocaleString()}</td>
                            <td className="py-2 text-right">
                              <span className={`font-bold ${isLC ? "text-amber-500" : "text-violet-500"}`}>{rating}</span>
                              <span className={`ml-1 text-[10px] ${delta >= 0 ? "text-emerald-500" : "text-red-400"}`}>{delta >= 0 ? `+${delta}` : delta}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
interface FriendPageProps {
  friendProfileId: string;
  userData: UserDataType;
  friendData: UserDataType;
  userDetails: UserDetails;
  friendDetails: UserDetails;
}

export default function Try({ friendProfileId, userData, friendData, userDetails, friendDetails }: FriendPageProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"profile" | "comparison">("profile");

  const userName = userDetails?.name || (session?.user as any)?.userId || "You";
  const friendName = friendDetails?.name || friendProfileId;

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-zinc-950 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-zinc-400">Viewing friend:</span>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">@{friendProfileId}</span>
          </div>
          <div className="flex gap-2 p-1 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm w-fit">
            <button onClick={() => setActiveTab("profile")}
              className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${activeTab === "profile" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 shadow-sm" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}>
              👤 Friend Profile
            </button>
            <button onClick={() => setActiveTab("comparison")}
              className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${activeTab === "comparison" ? "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400 shadow-sm" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}>
              ⚔️ Comparison
            </button>
          </div>
        </div>
        <div key={activeTab} style={{ animation: "fadeSlideIn 0.2s ease-out" }}>
          <style>{`@keyframes fadeSlideIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>
          {activeTab === "profile" && <ProfileTab data={friendData} details={friendDetails} username={friendProfileId} avatarUrl={(friendDetails as any)?.imageUrl} />}
          {activeTab === "comparison" && <ComparisonTab userData={userData} friendData={friendData} userName={userName} friendName={friendName} />}
        </div>
      </div>
    </div>
  );
}