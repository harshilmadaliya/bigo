"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { UserDetails } from "@/types/UserDetailsType";
import { UserDataType } from "@/types/UserDataType";
import UserRelactionCard from "./UserRelactionCard";
import GetUserFriendRelactionshipStatus from "./GetUserFriendRelactionshipStatus";

// ─── Types ────────────────────────────────────────────────────────────────────
interface CFQuestionStat { rating: number; solvedCount: number; total: number; }
interface RatingPoint { ts: number; rating: number; label: string; }
interface TooltipState { visible: boolean; x: number; y: number; content: React.ReactNode; }

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function fmtDateShort(ts: number) {
  if (!ts || ts === 0) return "";
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function fmtMonthYear(ts: number) {
  if (!ts || ts === 0) return "";
  return new Date(ts).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}
function fmtTime(s: number) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}m ${sec}s`;
}
function totalCFSolved(stats: CFQuestionStat[]) { return stats?.[0]?.total ?? 0; }

// ─── Floating Tooltip ─────────────────────────────────────────────────────────
function ChartTooltip({ tooltip }: { tooltip: TooltipState }) {
  if (!tooltip.visible) return null;
  return (
    <div className="fixed z-[9999] pointer-events-none" style={{ left: tooltip.x + 14, top: tooltip.y - 14 }}>
      <div className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[11px] rounded-xl px-3 py-2.5 shadow-2xl border border-zinc-700 dark:border-zinc-200 whitespace-nowrap leading-relaxed">
        {tooltip.content}
      </div>
    </div>
  );
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, highlight }: { label: string; value: string | number; sub?: string; highlight?: "amber" | "violet" | "emerald" }) {
  const hl = { amber: "ring-2 ring-amber-400/40 bg-amber-50 dark:bg-amber-900/20", violet: "ring-2 ring-violet-400/40 bg-violet-50 dark:bg-violet-900/20", emerald: "ring-2 ring-emerald-400/40 bg-emerald-50 dark:bg-emerald-900/20" };
  return (
    <div className={`rounded-xl p-3.5 border border-zinc-200/60 dark:border-zinc-700/40 ${highlight ? hl[highlight] : "bg-zinc-50 dark:bg-zinc-800/60"}`}>
      <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mb-1">{label}</div>
      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{value}</div>
      {sub && <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function BarRow({ label, count, max, color, labelClass = "" }: { label: string; count: number; max: number; color: string; labelClass?: string }) {
  const [hov, setHov] = useState(false);
  return (
    <div className="flex items-center gap-2 mb-1.5" onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <span className={`text-xs w-24 shrink-0 truncate ${labelClass}`}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.round((count / max) * 100)}%`, background: color, opacity: hov ? 1 : 0.82 }} />
      </div>
      <span className={`text-xs font-semibold min-w-[22px] text-right ${hov ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-700 dark:text-zinc-300"}`}>{count}</span>
    </div>
  );
}

function ContestRow({ name, date, rank, delta, rating }: { name: string; date: string; rank: number; delta: number; rating: number }) {
  const up = delta >= 0;
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg mb-2 border border-zinc-200/40 dark:border-zinc-700/30 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
      <div>
        <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">{name}</div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{date}</div>
      </div>
      <div className="flex items-center gap-4 text-right">
        <div>
          <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">#{rank.toLocaleString()}</div>
          <div className="text-[11px] text-zinc-400">rank</div>
        </div>
        <div className={`text-sm font-bold min-w-[36px] ${up ? "text-emerald-500" : "text-red-500"}`}>{up ? "+" : ""}{delta}</div>
        <div className="text-xs font-mono font-semibold text-zinc-500">{rating}</div>
      </div>
    </div>
  );
}

// ─── SparkLine (profile tab) ──────────────────────────────────────────────────
function SparkLine({ values, color, labels }: { values: number[]; color: string; labels?: string[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values), range = max - min || 1;
  const W = 400, H = 80, pL = 38, pR = 12, pT = 10, pB = 8;
  const iW = W - pL - pR, iH = H - pT - pB;
  const pts = values.map((v, i) => ({ x: pL + (i / (values.length - 1)) * iW, y: pT + (1 - (v - min) / range) * iH, v }));
  const polyPts = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} ${pts.slice(1).map(p => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} L${pts[pts.length-1].x.toFixed(1)},${(pT+iH).toFixed(1)} L${pts[0].x.toFixed(1)},${(pT+iH).toFixed(1)} Z`;
  const uid = `sp${color.replace("#","")}`;
  const yTicks = [min, min + range * 0.5, max].map(v => ({ v: Math.round(v), y: pT + (1 - (v - min) / range) * iH }));
  const handleMM = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    let best = 0, bestD = Infinity;
    pts.forEach((p, i) => { const d = Math.abs(p.x - mx); if (d < bestD) { bestD = d; best = i; } });
    setActiveIdx(best);
    setTooltip({ visible: true, x: e.clientX, y: e.clientY, content: (
      <div>
        {labels?.[best] && <div className="text-[10px] text-zinc-400 mb-0.5 max-w-[180px] truncate">{labels[best]}</div>}
        <div className="font-bold" style={{ color }}>Rating: {pts[best].v}</div>
      </div>
    )});
  };
  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full cursor-crosshair" style={{ height: 90 }} preserveAspectRatio="xMidYMid meet" onMouseMove={handleMM} onMouseLeave={() => { setTooltip(t => ({ ...t, visible: false })); setActiveIdx(null); }}>
        <defs><linearGradient id={uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.25" /><stop offset="100%" stopColor={color} stopOpacity="0.02" /></linearGradient></defs>
        {yTicks.map((t, i) => (<g key={i}><line x1={pL-2} y1={t.y} x2={W-pR} y2={t.y} stroke="#e4e4e7" strokeWidth="0.5" strokeDasharray="4 3" /><text x={pL-4} y={t.y+3.5} textAnchor="end" style={{ fontSize: 7.5, fill: "#a1a1aa", fontFamily: "monospace" }}>{t.v}</text></g>))}
        <line x1={pL} y1={pT} x2={pL} y2={pT+iH} stroke="#d4d4d8" strokeWidth="0.8" />
        <path d={area} fill={`url(#${uid})`} />
        <polyline points={polyPts} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={activeIdx===i?5:3} fill={color} stroke="white" strokeWidth="1.5" style={{ transition: "r 0.1s" }} />)}
        {activeIdx !== null && (() => { const p = pts[activeIdx]; return (<><line x1={p.x} y1={pT} x2={p.x} y2={pT+iH} stroke={color} strokeWidth="1" strokeDasharray="3 2" opacity="0.4" /><rect x={p.x-24} y={p.y-20} width={48} height={16} rx="4" fill={color} opacity="0.95" /><text x={p.x} y={p.y-9} textAnchor="middle" style={{ fontSize: 9, fill: "#fff", fontWeight: 700, fontFamily: "monospace" }}>{p.v}</text></>); })()}
      </svg>
    </>
  );
}

// ─── Heatmap ──────────────────────────────────────────────────────────────────
function Heatmap({ activity, palette }: { activity: Record<string, number>; palette: string[] }) {
  const vals = Object.values(activity), max = Math.max(...vals, 1);
  const keys = Object.keys(activity).sort();
  const cells = Array.from({ length: 182 }, (_, i) => {
    const key = keys[i % keys.length]; const v = key ? activity[key] || 0 : 0;
    const ts = key ? parseInt(key) * 1000 : 0;
    return { lvl: v===0?0:v<max*0.25?1:v<max*0.5?2:v<max*0.75?3:4, v, ts };
  });
  return (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: "repeat(26, 1fr)" }}>
      {cells.map((c, i) => <div key={i} className="aspect-square rounded-[2px] cursor-pointer transition-transform hover:scale-125 hover:z-10" style={{ background: palette[c.lvl] }} title={c.v > 0 ? `${c.v} submission${c.v!==1?"s":""}${c.ts?" · "+new Date(c.ts).toLocaleDateString("en-IN",{day:"numeric",month:"short"}):""}` : "No activity"} />)}
    </div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ lc, cf }: { lc: number; cf: number }) {
  const [hov, setHov] = useState<"lc"|"cf"|null>(null);
  const total = lc + cf, r = 40, c = 50, circ = 2*Math.PI*r, lcDash = (lc/total)*circ;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx={c} cy={c} r={r} fill="none" stroke="#8B5CF6" strokeWidth={hov==="cf"?20:18} style={{ transition: "stroke-width 0.2s" }} className="cursor-pointer" onMouseEnter={()=>setHov("cf")} onMouseLeave={()=>setHov(null)} />
      <circle cx={c} cy={c} r={r} fill="none" stroke="#F59E0B" strokeWidth={hov==="lc"?20:18} strokeDasharray={`${lcDash} ${circ-lcDash}`} strokeLinecap="butt" transform={`rotate(-90 ${c} ${c})`} style={{ transition: "stroke-width 0.2s" }} className="cursor-pointer" onMouseEnter={()=>setHov("lc")} onMouseLeave={()=>setHov(null)} />
      {hov ? (<><text x={c} y={c-5} textAnchor="middle" style={{ fontSize:11, fontWeight:700, fill: hov==="lc"?"#F59E0B":"#8B5CF6" }}>{hov==="lc"?lc:cf}</text><text x={c} y={c+8} textAnchor="middle" style={{ fontSize:6.5, fill:"#71717a" }}>{hov==="lc"?"LeetCode":"Codeforces"}</text></>) : (<><text x={c} y={c-4} textAnchor="middle" style={{ fontSize:10, fontWeight:700, fill:"currentColor" }}>{total}</text><text x={c} y={c+9} textAnchor="middle" style={{ fontSize:6, fill:"#a1a1aa" }}>total</text></>)}
    </svg>
  );
}

function TabToggle({ tabs, active, onSelect, color = "amber" }: { tabs: { id: string; label: string }[]; active: string; onSelect: (id: string) => void; color?: "amber"|"violet" }) {
  const ac = color==="amber" ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700" : "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700";
  return (<div className="flex gap-1.5">{tabs.map(t => <button key={t.id} onClick={()=>onSelect(t.id)} className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-colors ${active===t.id?ac:"border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-zinc-300"}`}>{t.label}</button>)}</div>);
}

function Badge({ text, color }: { text: string; color: "emerald"|"amber"|"violet"|"blue"|"red" }) {
  const cls = { emerald:"bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800", amber:"bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800", violet:"bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 border-violet-200 dark:border-violet-800", blue:"bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800", red:"bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800" }[color];
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cls}`}>{text}</span>;
}

// ─── DualRatingChart — fixed dates, full-width, smooth bezier ─────────────────
function DualRatingChart({ userPoints, friendPoints, userColor, friendColor, userName, friendName }: {
  userPoints: RatingPoint[]; friendPoints: RatingPoint[];
  userColor: string; friendColor: string; userName: string; friendName: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });
  const [curX, setCurX] = useState<number|null>(null);
  const [nearU, setNearU] = useState<number|null>(null);
  const [nearF, setNearF] = useState<number|null>(null);

  const allPts = [...userPoints, ...friendPoints].filter(p => p.ts > 0 && p.rating > 0);
  if (allPts.length < 2) return <div className="flex items-center justify-center h-40 text-xs text-zinc-400 italic bg-zinc-50 dark:bg-zinc-800/40 rounded-xl">Not enough contest data to plot</div>;

  const allTs = allPts.map(p => p.ts), allR = allPts.map(p => p.rating);
  const minTs = Math.min(...allTs), maxTs = Math.max(...allTs);
  const rawMin = Math.min(...allR), rawMax = Math.max(...allR);
  const rPad = (rawMax - rawMin) * 0.15 || 60;
  const rMin = rawMin - rPad, rMax = rawMax + rPad;
  const tsRange = maxTs - minTs || 1, rRange = rMax - rMin;

  const W = 560, H = 200, pL = 52, pR = 16, pT = 24, pB = 44;
  const iW = W - pL - pR, iH = H - pT - pB;
  const tx = (ts: number) => pL + ((ts - minTs) / tsRange) * iW;
  const ty = (r: number) => pT + (1 - (r - rMin) / rRange) * iH;

  const sortU = [...userPoints].filter(p => p.ts > 0 && p.rating > 0).sort((a,b) => a.ts - b.ts);
  const sortF = [...friendPoints].filter(p => p.ts > 0 && p.rating > 0).sort((a,b) => a.ts - b.ts);
  const uCoords = sortU.map(p => ({ x: tx(p.ts), y: ty(p.rating), ts: p.ts, rating: p.rating, label: p.label }));
  const fCoords = sortF.map(p => ({ x: tx(p.ts), y: ty(p.rating), ts: p.ts, rating: p.rating, label: p.label }));

  // Smooth bezier path
  const bezier = (coords: {x:number;y:number}[]) => coords.map((p,i) => {
    if (i===0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    const prev = coords[i-1], cpx = (prev.x+p.x)/2;
    return `C${cpx.toFixed(1)},${prev.y.toFixed(1)} ${cpx.toFixed(1)},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");

  const uPath = bezier(uCoords);
  const fPath = bezier(fCoords);
  const uArea = uCoords.length ? uPath + ` L${uCoords[uCoords.length-1].x},${pT+iH} L${uCoords[0].x},${pT+iH} Z` : "";
  const fArea = fCoords.length ? fPath + ` L${fCoords[fCoords.length-1].x},${pT+iH} L${fCoords[0].x},${pT+iH} Z` : "";

  // Y-axis ticks — 5 levels
  const yTicks = Array.from({length:5},(_,i) => { const v = rMin+(i/4)*rRange; return { v:Math.round(v), y:ty(v) }; });

  // X-axis — use actual contest dates, max 6 labels, no duplicates
  const allTsSorted = [...new Set([...sortU.map(p=>p.ts), ...sortF.map(p=>p.ts)])].sort((a,b)=>a-b);
  const xStep = Math.max(1, Math.ceil((allTsSorted.length-1)/5));
  const xTicks = allTsSorted.filter((_,i) => i===0 || i===allTsSorted.length-1 || i%xStep===0).slice(0,7);

  const handleMM = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    setCurX(mx);
    let ui=-1, ud=Infinity;
    uCoords.forEach((p,i) => { const d=Math.abs(p.x-mx); if(d<ud){ud=d;ui=i;} });
    let fi=-1, fd=Infinity;
    fCoords.forEach((p,i) => { const d=Math.abs(p.x-mx); if(d<fd){fd=d;fi=i;} });
    setNearU(ui>=0?ui:null); setNearF(fi>=0?fi:null);
    const up = ui>=0?uCoords[ui]:null, fp = fi>=0?fCoords[fi]:null;
    const dateStr = up ? fmtDateShort(up.ts) : fp ? fmtDateShort(fp.ts) : "";
    setTooltip({ visible:true, x:e.clientX, y:e.clientY, content:(
      <div className="min-w-[140px]">
        {dateStr && <div className="text-[10px] text-zinc-400 mb-1.5 pb-1 border-b border-zinc-700 dark:border-zinc-300 font-semibold">{dateStr}</div>}
        {up && <div className="flex items-center justify-between gap-5 mb-1"><div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{background:userColor}} /><span style={{color:userColor}} className="font-semibold">{userName}</span></div><span className="font-bold text-white dark:text-zinc-900 font-mono">{up.rating}</span></div>}
        {fp && <div className="flex items-center justify-between gap-5"><div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full border border-dashed" style={{borderColor:friendColor}} /><span style={{color:friendColor}} className="font-semibold">{friendName}</span></div><span className="font-bold text-white dark:text-zinc-900 font-mono">{fp.rating}</span></div>}
        {up && fp && <div className="text-[9px] text-zinc-400 mt-1.5 pt-1 border-t border-zinc-700 dark:border-zinc-300">Δ {Math.abs(up.rating-fp.rating)} · {up.rating>fp.rating?`${userName} leads`:up.rating<fp.rating?`${friendName} leads`:"tied"}</div>}
      </div>
    )});
  };

  const uidU = `ug${userColor.replace("#","")}`;
  const uidF = `fg${friendColor.replace("#","")}`;

  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full cursor-crosshair" style={{ height: 200 }} preserveAspectRatio="xMidYMid meet"
        onMouseMove={handleMM} onMouseLeave={() => { setTooltip(t=>({...t,visible:false})); setCurX(null); setNearU(null); setNearF(null); }}>
        <defs>
          <linearGradient id={uidU} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={userColor} stopOpacity="0.18" /><stop offset="100%" stopColor={userColor} stopOpacity="0.01" /></linearGradient>
          <linearGradient id={uidF} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={friendColor} stopOpacity="0.12" /><stop offset="100%" stopColor={friendColor} stopOpacity="0.01" /></linearGradient>
        </defs>

        {/* Grid + Y labels */}
        {yTicks.map((t,i) => (
          <g key={i}>
            <line x1={pL} y1={t.y} x2={W-pR} y2={t.y} stroke="#e4e4e7" strokeWidth="0.6" strokeDasharray="4 3" />
            <text x={pL-7} y={t.y+3.5} textAnchor="end" style={{ fontSize:9, fill:"#a1a1aa", fontFamily:"monospace" }}>{t.v}</text>
          </g>
        ))}

        {/* X labels — actual contest dates */}
        {xTicks.map((ts,i) => (
          <text key={i} x={Math.max(pL, Math.min(tx(ts), W-pR-10))} y={H-8} textAnchor="middle" style={{ fontSize:9, fill:"#a1a1aa" }}>
            {fmtMonthYear(ts)}
          </text>
        ))}

        {/* Axes */}
        <line x1={pL} y1={pT} x2={pL} y2={pT+iH} stroke="#d4d4d8" strokeWidth="1" />
        <line x1={pL} y1={pT+iH} x2={W-pR} y2={pT+iH} stroke="#d4d4d8" strokeWidth="1" />

        {/* Crosshair */}
        {curX !== null && curX >= pL && curX <= W-pR && (
          <line x1={curX} y1={pT} x2={curX} y2={pT+iH} stroke="#a1a1aa" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        )}

        {/* Areas */}
        {fArea && <path d={fArea} fill={`url(#${uidF})`} />}
        {uArea && <path d={uArea} fill={`url(#${uidU})`} />}

        {/* Friend line dashed */}
        {fCoords.length>=2 && <path d={fPath} fill="none" stroke={friendColor} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="7 4" />}
        {fCoords.map((p,i) => <circle key={i} cx={p.x} cy={p.y} r={nearF===i?6:3} fill={friendColor} stroke="white" strokeWidth="1.5" opacity={nearF===i?1:0.8} style={{transition:"r 0.12s"}} />)}

        {/* User line solid */}
        {uCoords.length>=2 && <path d={uPath} fill="none" stroke={userColor} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />}
        {uCoords.map((p,i) => <circle key={i} cx={p.x} cy={p.y} r={nearU===i?7:3.5} fill={userColor} stroke="white" strokeWidth="2" style={{transition:"r 0.12s"}} />)}

        {/* Hover callout pills */}
        {nearU !== null && (() => {
          const p = uCoords[nearU], lW=56, lH=20;
          const lx = Math.max(pL, Math.min(p.x-lW/2, W-pR-lW));
          const ly = p.y-28 < pT ? p.y+12 : p.y-28;
          return (<g><rect x={lx} y={ly} width={lW} height={lH} rx="5" fill={userColor} opacity="0.95" /><text x={lx+lW/2} y={ly+13} textAnchor="middle" style={{fontSize:10,fill:"#fff",fontWeight:700,fontFamily:"monospace"}}>{p.rating}</text></g>);
        })()}
        {nearF !== null && (() => {
          const p = fCoords[nearF], lW=56, lH=20;
          const lx = Math.max(pL, Math.min(p.x-lW/2, W-pR-lW));
          const ly = p.y+12;
          return (<g><rect x={lx} y={ly} width={lW} height={lH} rx="5" fill={friendColor} opacity="0.88" /><text x={lx+lW/2} y={ly+13} textAnchor="middle" style={{fontSize:10,fill:"#fff",fontWeight:700,fontFamily:"monospace"}}>{p.rating}</text></g>);
        })()}
      </svg>
    </>
  );
}

// ─── GroupedBarChart — full-width, proper sizing ──────────────────────────────
function GroupedBarChart({ categories, userValues, friendValues, userColor, friendColor, userName, friendName }: {
  categories: string[]; userValues: number[]; friendValues: number[];
  userColor: string; friendColor: string; userName: string; friendName: string;
}) {
  const [tooltip, setTooltip] = useState<TooltipState>({ visible:false, x:0, y:0, content:null });
  const [hov, setHov] = useState<{i:number;who:"u"|"f"}|null>(null);

  const maxVal = Math.max(...userValues, ...friendValues, 1);
  const W = 480, H = 180, pL = 38, pR = 12, pT = 20, pB = 36;
  const iW = W-pL-pR, iH = H-pT-pB;
  const n = categories.length;
  const groupW = iW/n;
  const bW = Math.min(groupW*0.34, 28);
  const gap = 5;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => ({ v: Math.round(f*maxVal), y: pT+(1-f)*iH }));

  return (
    <>
      <ChartTooltip tooltip={tooltip} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 190 }} preserveAspectRatio="xMidYMid meet"
        onMouseLeave={() => { setTooltip(t=>({...t,visible:false})); setHov(null); }}>

        {/* Grid + Y labels */}
        {yTicks.map((t,i) => (
          <g key={i}>
            <line x1={pL} y1={t.y} x2={W-pR} y2={t.y} stroke="#e4e4e7" strokeWidth="0.6" strokeDasharray="4 3" />
            <text x={pL-5} y={t.y+3.5} textAnchor="end" style={{fontSize:8.5,fill:"#a1a1aa",fontFamily:"monospace"}}>{t.v}</text>
          </g>
        ))}

        {/* Axes */}
        <line x1={pL} y1={pT} x2={pL} y2={pT+iH} stroke="#d4d4d8" strokeWidth="1" />
        <line x1={pL} y1={pT+iH} x2={W-pR} y2={pT+iH} stroke="#d4d4d8" strokeWidth="1" />

        {/* Legend */}
        <rect x={pL} y={4} width={10} height={10} rx="2.5" fill={userColor} opacity="0.9" />
        <text x={pL+14} y={12} style={{fontSize:9,fill:"#71717a"}}>{userName}</text>
        <rect x={pL+80} y={4} width={10} height={10} rx="2.5" fill={friendColor} opacity="0.8" />
        <text x={pL+94} y={12} style={{fontSize:9,fill:"#71717a"}}>{friendName}</text>

        {/* Bars */}
        {categories.map((cat, i) => {
          const gx = pL + i*groupW + groupW/2;
          const uH = Math.max((userValues[i]/maxVal)*iH, userValues[i]>0?3:0);
          const fH = Math.max((friendValues[i]/maxVal)*iH, friendValues[i]>0?3:0);
          const uX = gx - bW - gap/2, fX = gx + gap/2, baseY = pT+iH;
          const uHov = hov?.i===i && hov.who==="u";
          const fHov = hov?.i===i && hov.who==="f";
          const dim = hov !== null && hov.i !== i;
          return (
            <g key={cat}>
              {/* User bar */}
              <rect x={uX} y={baseY-uH} width={bW} height={Math.max(uH,1)} rx="3.5"
                fill={userColor} opacity={dim?0.2:uHov?1:0.82} style={{cursor:"pointer",transition:"opacity 0.15s"}}
                onMouseMove={e => { setHov({i,who:"u"}); setTooltip({visible:true,x:e.clientX,y:e.clientY,content:(
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{background:userColor}}/>
                    <span className="font-semibold" style={{color:userColor}}>{userName}</span>
                    <span className="text-zinc-400">·</span><span>{cat}</span>
                    <span className="font-bold text-white dark:text-zinc-900 font-mono ml-1">{userValues[i]}</span>
                  </div>
                )}); }} />

              {/* Friend bar */}
              <rect x={fX} y={baseY-fH} width={bW} height={Math.max(fH,1)} rx="3.5"
                fill={friendColor} opacity={dim?0.15:fHov?1:0.72} style={{cursor:"pointer",transition:"opacity 0.15s"}}
                onMouseMove={e => { setHov({i,who:"f"}); setTooltip({visible:true,x:e.clientX,y:e.clientY,content:(
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{background:friendColor}}/>
                    <span className="font-semibold" style={{color:friendColor}}>{friendName}</span>
                    <span className="text-zinc-400">·</span><span>{cat}</span>
                    <span className="font-bold text-white dark:text-zinc-900 font-mono ml-1">{friendValues[i]}</span>
                  </div>
                )}); }} />

              {/* Value labels above bars */}
              {uH > 22 && <text x={uX+bW/2} y={baseY-uH-5} textAnchor="middle" style={{fontSize:8.5,fill:userColor,fontWeight:700,opacity:dim?0.25:1}}>{userValues[i]}</text>}
              {fH > 22 && <text x={fX+bW/2} y={baseY-fH-5} textAnchor="middle" style={{fontSize:8.5,fill:friendColor,fontWeight:700,opacity:dim?0.25:1}}>{friendValues[i]}</text>}

              {/* Callout for short hovered bars */}
              {uHov && uH<=22 && userValues[i]>0 && (<g><rect x={uX+bW/2-16} y={baseY-uH-22} width={32} height={16} rx="4" fill={userColor} /><text x={uX+bW/2} y={baseY-uH-12} textAnchor="middle" style={{fontSize:9.5,fill:"#fff",fontWeight:700}}>{userValues[i]}</text></g>)}
              {fHov && fH<=22 && friendValues[i]>0 && (<g><rect x={fX+bW/2-16} y={baseY-fH-22} width={32} height={16} rx="4" fill={friendColor} /><text x={fX+bW/2} y={baseY-fH-12} textAnchor="middle" style={{fontSize:9.5,fill:"#fff",fontWeight:700}}>{friendValues[i]}</text></g>)}

              {/* X label */}
              <text x={gx} y={H-6} textAnchor="middle" style={{fontSize:9.5,fill:hov?.i===i?"#52525b":"#a1a1aa",fontWeight:hov?.i===i?600:400,transition:"fill 0.15s"}}>{cat}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
}

// ─── Winner Info Modal ─────────────────────────────────────────────────────────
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
          <div className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{isTie?"🤝 Breakdown":`👑 ${winner}'s Edge`}</div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 w-7 h-7 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="space-y-2.5">
          {categories.map(cat => {
            const uB=cat.uVal>cat.fVal, fB=cat.fVal>cat.uVal, tied=cat.uVal===cat.fVal;
            const diff=Math.abs(cat.uVal-cat.fVal);
            return (
              <div key={cat.label} className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl p-3 border border-zinc-200/50 dark:border-zinc-700/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-zinc-500">{cat.label}</span>
                  {tied?<Badge text="Tied" color="blue"/>:uB?<Badge text={`+${diff} ${userName}`} color="emerald"/>:<Badge text={`+${diff} ${friendName}`} color="violet"/>}
                </div>
                {[{label:userName,val:cat.uVal,color:userColor,better:uB},{label:friendName,val:cat.fVal,color:friendColor,better:fB}].map(row => (
                  <div key={row.label} className="mb-1.5">
                    <div className="flex justify-between text-[10px] mb-0.5"><span className="text-zinc-400 font-medium">{row.label}</span><span className="font-bold font-mono" style={{color:row.better?row.color:"#71717a"}}>{row.val.toLocaleString()}</span></div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden"><div className="h-full rounded-full transition-all duration-700" style={{width:`${(row.val/Math.max(cat.uVal,cat.fVal,1))*100}%`,background:row.color,opacity:row.better?1:0.3}}/></div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const emptyData = {
  userData: {
    codeforces: { codeforcesContestStats:{contestsAttended:0,bestRank:0,maxRating:0,currentRating:0,currentTitle:""}, codeforcesContestsHistory:[{contestId:0,contestName:"",handle:"",rank:0,ratingUpdateTimeSeconds:0,oldRating:0,newRating:0}], topicStats:{"":0}, codeForcesQuestionStats:[{rating:0,solvedCount:0,total:0}], dailySubmissionActivity:{"":0}, streakStats:{maxStreak:0,totalActiveDays:0} },
    leetcode: { leetcodeContestStats:{contestAttend:0,contestRating:0,contestGlobalRanking:0,totalParticipants:0,contestTopPercentage:0}, leetcodeContestsHistory:[{title:"",startTime:0,ranking:0,rating:0,problemsSolved:0,totalProblems:0,finishTimeInSeconds:0}], topicStats:{"":0}, leetCodeQuestionStats:{total:0,easy:0,medium:0,hard:0}, dailySubmissionActivity:{"":0}, streakStats:{maxStreak:0,totalActiveDays:0} },
    userId:"",
  },
};

// ─── Profile Tab ──────────────────────────────────────────────────────────────
function ProfileTab({ data, details, username, currentUserEmail, avatarUrl }: { data: UserDataType; details: UserDetails; username: string; currentUserEmail:string; avatarUrl?: string }) {
  const [contestTab, setContestTab] = useState<"lc"|"cf">("lc");
  const [topicTab, setTopicTab] = useState<"lc"|"cf">("lc");
  const [heatTab, setHeatTab] = useState<"lc"|"cf"|"all">("lc");
  const lc = data.userData.leetcode || emptyData.userData.leetcode;
  const cf = data.userData.codeforces || emptyData.userData.codeforces;
  const lcTotal = lc.leetCodeQuestionStats.total, cfTotal = totalCFSolved(cf.codeForcesQuestionStats);
  const lcTopics = Object.entries(lc.topicStats).sort((a:any,b:any)=>b[1]-a[1]).slice(0,10).map(([k,v])=>({name:k.replace(/_/g," "),count:v as any}));
  const cfTopics = Object.entries(cf.topicStats).sort((a:any,b:any)=>b[1]-a[1]).map(([k,v])=>({name:k,count:v as number}));
  const activeTopics = topicTab==="lc"?lcTopics:cfTopics, topicMax = activeTopics[0]?.count||1;
  const greenPal=["#f4f4f5","#C0DD97","#639922","#3B6D11","#173404"], purpPal=["#f4f4f5","#DDD6FE","#8B5CF6","#5B21B6","#2E1065"];
  const heatActivity = heatTab==="lc"?lc.dailySubmissionActivity:heatTab==="cf"?cf.dailySubmissionActivity:{...lc.dailySubmissionActivity,...cf.dailySubmissionActivity};
  const heatPal = heatTab==="cf"?purpPal:greenPal;
  const lcRatings = lc.leetcodeContestsHistory.map(c=>c.rating).reverse();
  const lcLabels = lc.leetcodeContestsHistory.map(c=>c.title).reverse();
  const cfRatings = cf.codeforcesContestsHistory.map(c=>c.newRating);
  const cfQMax = Math.max(...cf.codeForcesQuestionStats.map(s=>s.solvedCount),1);
  const ratingColor: Record<string,string> = {800:"#94A3B8",900:"#4ade80",1000:"#16a34a",1100:"#3b82f6",1200:"#2563eb",1300:"#7c3aed"};
  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex gap-4 items-start mb-4">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-2xl font-bold text-amber-600 border-2 border-amber-200 dark:border-amber-800 overflow-hidden">
              {avatarUrl?<Image src={avatarUrl} width={64} height={64} alt={details.name} className="rounded-full object-cover"/>:<span>{details.name?.[0]?.toUpperCase()||username[0]?.toUpperCase()}</span>}
            </div>
            <div className="absolute inset-[-3px] rounded-full border-2 border-amber-400/60 pointer-events-none"/>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{details.name||username}</div>
            <div className="text-xs text-zinc-400 mb-2">@{username} · Member since {new Date(details.createdAt).toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</div>
            <div className="flex flex-wrap gap-3 text-xs text-zinc-400 mb-2">
              {details.country&&<span>📍 {details.country}</span>}
              {details.college&&<span>🎓 {details.college}{details.branch?` · ${details.branch}`:""}</span>}
              <span className="text-emerald-500 font-medium">● Active</span>
            </div>
            {details.bio&&<div className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 leading-relaxed max-w-md">{details.bio}</div>}
            <div className="flex flex-wrap gap-2">
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">LeetCode connected</span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400">Codeforces connected</span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">🔥 {lc.streakStats.maxStreak}-day streak</span>
            </div>
          </div>
        </div>
        <div>
          Make Friend
          <div>
            
            <GetUserFriendRelactionshipStatus currentUserEmail={currentUserEmail} friendEmail={details.email} />
          </div>
        </div>
        <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <div className="flex flex-wrap justify-center gap-2">
            {[["GitHub",details.github],["LinkedIn",details.linkedin],["Twitter",details.twitter],["Instagram",details.instagram],["Email",details.email]].filter(([,h])=>h).map(([plat,handle])=>(
              <a key={plat} href={handle} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
                <span className="font-medium">{plat}</span><span className="text-zinc-400 truncate max-w-[80px]">{handle}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total solved" value={lcTotal+cfTotal} sub="across 2 platforms"/>
        <StatCard label="Max streak" value={`${lc.streakStats.maxStreak}d`} sub={`${lc.streakStats.totalActiveDays} active days`}/>
        <StatCard label="LC Rating" value={lc.leetcodeContestStats.contestRating||lc.leetcodeContestsHistory[0]?.rating||"—"} sub={`Top ${lc.leetcodeContestStats.contestTopPercentage||"5"}%`}/>
        <StatCard label="CF Rating" value={cf.codeforcesContestStats.currentRating||cf.codeforcesContestsHistory[0]?.newRating||"—"} sub={cf.codeforcesContestStats.currentTitle}/>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Contest Performance</div>
          <TabToggle tabs={[{id:"lc",label:"LeetCode"},{id:"cf",label:"Codeforces"}]} active={contestTab} onSelect={v=>setContestTab(v as "lc"|"cf")}/>
        </div>
        {contestTab==="lc" && (<>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            <StatCard label="Contests" value={lc.leetcodeContestStats.contestAttend||lc.leetcodeContestsHistory.length} sub="attended"/>
            <StatCard label="Best rank" value={`#${Math.min(...lc.leetcodeContestsHistory.map(c=>c.ranking)).toLocaleString()}`} sub="global"/>
            <StatCard label="Best rating" value={Math.max(...lc.leetcodeContestsHistory.map(c=>c.rating))} sub={`current: ${lc.leetcodeContestsHistory[0]?.rating||"—"}`}/>
          </div>
          <div className="mb-3"><SparkLine values={lcRatings} color="#F59E0B" labels={lcLabels}/></div>
          <div className="text-xs font-medium text-zinc-500 mb-2">Recent contests</div>
          {lc.leetcodeContestsHistory.map((c,i)=>{const prev=lc.leetcodeContestsHistory[i+1];return <ContestRow key={i} name={c.title} date={fmtDate(c.startTime)} rank={c.ranking} delta={prev?c.rating-prev.rating:0} rating={c.rating}/>;  })}
        </>)}
        {contestTab==="cf" && (<>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            <StatCard label="Contests" value={cf.codeforcesContestStats.contestsAttended||cf.codeforcesContestsHistory.length} sub="Div 2 + Div 3"/>
            <StatCard label="Best rank" value={`#${(cf.codeforcesContestStats.bestRank||Math.min(...cf.codeforcesContestsHistory.map(c=>c.rank))).toLocaleString()}`}/>
            <StatCard label="Max rating" value={cf.codeforcesContestStats.maxRating||Math.max(...cf.codeforcesContestsHistory.map(c=>c.newRating))}/>
            <StatCard label="Title" value={cf.codeforcesContestStats.currentTitle} sub={`rating: ${cf.codeforcesContestStats.currentRating||cf.codeforcesContestsHistory[0]?.newRating||"—"}`}/>
          </div>
          <div className="mb-3"><SparkLine values={cfRatings} color="#8B5CF6"/></div>
          <div className="text-xs font-medium text-zinc-500 mb-2">Recent contests</div>
          {cf.codeforcesContestsHistory.map((c,i)=><ContestRow key={i} name={c.contestName} date={fmtDate(c.ratingUpdateTimeSeconds*1000)} rank={c.rank} delta={c.newRating-c.oldRating} rating={c.newRating}/>)}
        </>)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Difficulty Breakdown</div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">LeetCode</div>
          <BarRow label="Easy" count={lc.leetCodeQuestionStats.easy} max={lc.leetCodeQuestionStats.total} color="#16a34a" labelClass="text-emerald-600 dark:text-emerald-400 font-medium"/>
          <BarRow label="Medium" count={lc.leetCodeQuestionStats.medium} max={lc.leetCodeQuestionStats.total} color="#d97706" labelClass="text-amber-600 dark:text-amber-400 font-medium"/>
          <BarRow label="Hard" count={lc.leetCodeQuestionStats.hard} max={lc.leetCodeQuestionStats.total} color="#dc2626" labelClass="text-red-600 dark:text-red-400 font-medium"/>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2 mt-4">Codeforces — by rating</div>
          {cf.codeForcesQuestionStats.map(s=><BarRow key={s.rating} label={String(s.rating)} count={s.solvedCount} max={cfQMax} color={ratingColor[s.rating]||"#8B5CF6"} labelClass="text-zinc-500 font-medium"/>)}
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Topic Breakdown</div>
            <TabToggle tabs={[{id:"lc",label:"LC"},{id:"cf",label:"CF"}]} active={topicTab} onSelect={v=>setTopicTab(v as "lc"|"cf")}/>
          </div>
          {activeTopics.map(t=><BarRow key={t.name} label={t.name} count={t.count} max={topicMax} color={topicTab==="lc"?"#F59E0B":"#8B5CF6"}/>)}
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Solve Activity</div>
          <div className="flex gap-1.5">
            {(["lc","cf","all"] as const).map(t=>(
              <button key={t} onClick={()=>setHeatTab(t)} className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${heatTab===t?(t==="cf"?"bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-700":"bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"):"border-zinc-200 dark:border-zinc-700 text-zinc-400"}`}>
                {t==="lc"?"LeetCode":t==="cf"?"Codeforces":"Combined"}
              </button>
            ))}
          </div>
        </div>
        <div className="text-[11px] text-zinc-400 mb-2">Last 6 months · hover for details</div>
        <Heatmap activity={heatActivity} palette={heatPal}/>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-[11px] text-zinc-400">Less</span>
          {heatPal.map((c,i)=><div key={i} className="w-2.5 h-2.5 rounded-[2px]" style={{background:c}}/>)}
          <span className="text-[11px] text-zinc-400">More</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Platform Split</div>
          <div className="flex gap-4 mb-3">
            <span className="flex items-center gap-1.5 text-xs text-zinc-500"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block"/>LeetCode {lcTotal}</span>
            <span className="flex items-center gap-1.5 text-xs text-zinc-500"><span className="w-2.5 h-2.5 rounded-sm bg-violet-500 inline-block"/>Codeforces {cfTotal}</span>
          </div>
          <div className="w-40 h-40 mx-auto"><DonutChart lc={lcTotal} cf={cfTotal}/></div>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Streak Stats</div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <StatCard label="LC Max Streak" value={`${lc.streakStats.maxStreak}d`} sub={`${lc.streakStats.totalActiveDays} active days`}/>
            <StatCard label="CF Max Streak" value={`${cf.streakStats.maxStreak}d`} sub={`${cf.streakStats.totalActiveDays} active days`}/>
          </div>
          <div className="flex gap-3 mt-3">
            <div className="flex-1 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-center border border-amber-100 dark:border-amber-900/40"><div className="text-2xl font-bold text-amber-600">{lcTotal}</div><div className="text-[11px] text-amber-500/80">LeetCode</div></div>
            <div className="flex-1 bg-violet-50 dark:bg-violet-900/20 rounded-xl p-3 text-center border border-violet-100 dark:border-violet-900/40"><div className="text-2xl font-bold text-violet-600">{cfTotal}</div><div className="text-[11px] text-violet-500/80">Codeforces</div></div>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">Recent LC Contest Details</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead><tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800"><th className="pb-2 pr-4 font-semibold">Contest</th><th className="pb-2 pr-4 font-semibold text-right">Rank</th><th className="pb-2 pr-4 font-semibold text-right">Solved</th><th className="pb-2 pr-4 font-semibold text-right">Time</th><th className="pb-2 font-semibold text-right">Rating</th></tr></thead>
            <tbody>{lc.leetcodeContestsHistory.map((c,i)=>(
              <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                <td className="py-2 pr-4 text-zinc-700 dark:text-zinc-300 font-medium max-w-[160px] truncate">{c.title}</td>
                <td className="py-2 pr-4 text-right text-zinc-500 font-mono">#{c.ranking.toLocaleString()}</td>
                <td className="py-2 pr-4 text-right text-zinc-500">{c.problemsSolved}/{c.totalProblems}</td>
                <td className="py-2 pr-4 text-right text-zinc-400">{fmtTime(c.finishTimeInSeconds)}</td>
                <td className="py-2 text-right font-bold font-mono text-amber-500">{c.rating}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Comparison Tab ────────────────────────────────────────────────────────────
function ComparisonTab({ userData, friendData, userName, friendName }: {
  userData: UserDataType; friendData: UserDataType; userName: string; friendName: string;
}) {
  const [showModal, setShowModal] = useState(false);
  const ulc = userData.userData?.leetcode || emptyData.userData.leetcode;
  const ucf = userData.userData?.codeforces || emptyData.userData.codeforces;
  const flc = friendData.userData?.leetcode || emptyData.userData.leetcode;
  const fcf = friendData.userData?.codeforces || emptyData.userData.codeforces;

  const uLcR = ulc.leetcodeContestStats.contestRating||ulc.leetcodeContestsHistory[0]?.rating||0;
  const fLcR = flc.leetcodeContestStats.contestRating||flc.leetcodeContestsHistory[0]?.rating||0;
  const uCfR = ucf.codeforcesContestStats.currentRating||ucf.codeforcesContestsHistory[0]?.newRating||0;
  const fCfR = fcf.codeforcesContestStats.currentRating||fcf.codeforcesContestsHistory[0]?.newRating||0;
  const uTotal = ulc.leetCodeQuestionStats.total+totalCFSolved(ucf.codeForcesQuestionStats);
  const fTotal = flc.leetCodeQuestionStats.total+totalCFSolved(fcf.codeForcesQuestionStats);
  const uMaxS = Math.max(ulc.streakStats.maxStreak,ucf.streakStats.maxStreak);
  const fMaxS = Math.max(flc.streakStats.maxStreak,fcf.streakStats.maxStreak);

  const categories = [
    {label:"LC Rating",uVal:uLcR,fVal:fLcR},{label:"CF Rating",uVal:uCfR,fVal:fCfR},
    {label:"Total Solved",uVal:uTotal,fVal:fTotal},{label:"Max Streak",uVal:uMaxS,fVal:fMaxS},
  ];
  const uScore=categories.filter(c=>c.uVal>c.fVal).length, fScore=categories.filter(c=>c.fVal>c.uVal).length;
  const tieCount=categories.filter(c=>c.uVal===c.fVal).length;
  const winner=uScore>fScore?userName:fScore>uScore?friendName:"Tie";
  const isUserWinner=winner===userName, isTie=winner==="Tie";

  const uLcPts: RatingPoint[] = ulc.leetcodeContestsHistory.filter(c=>c.startTime>0&&c.rating>0).map(c=>({ts:c.startTime,rating:c.rating,label:c.title}));
  const fLcPts: RatingPoint[] = flc.leetcodeContestsHistory.filter(c=>c.startTime>0&&c.rating>0).map(c=>({ts:c.startTime,rating:c.rating,label:c.title}));
  const uCfPts: RatingPoint[] = ucf.codeforcesContestsHistory.filter(c=>c.ratingUpdateTimeSeconds>0).map(c=>({ts:c.ratingUpdateTimeSeconds*1000,rating:c.newRating,label:c.contestName}));
  const fCfPts: RatingPoint[] = fcf.codeforcesContestsHistory.filter(c=>c.ratingUpdateTimeSeconds>0).map(c=>({ts:c.ratingUpdateTimeSeconds*1000,rating:c.newRating,label:c.contestName}));
  const allCfR = Array.from(new Set([...ucf.codeForcesQuestionStats.map(s=>s.rating),...fcf.codeForcesQuestionStats.map(s=>s.rating)])).filter(r=>r>0).sort((a,b)=>a-b);

  const UC = "#10b981", FC = "#8B5CF6";

  return (
    <div className="space-y-4">
      <WinnerInfoModal isOpen={showModal} onClose={()=>setShowModal(false)} winner={winner} isTie={isTie} categories={categories} userName={userName} friendName={friendName} userColor={UC} friendColor={FC}/>

      {/* ── 1. Winner Banner ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">🏆 Overall Result</div>
        <div className={`rounded-xl p-4 mb-4 relative overflow-hidden border ${isTie?"border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50":isUserWinner?"border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-zinc-900":"border-violet-200 dark:border-violet-800 bg-gradient-to-br from-violet-50 to-white dark:from-violet-900/20 dark:to-zinc-900"}`}>
          <button onClick={()=>setShowModal(true)} className="absolute top-3 right-3 w-7 h-7 rounded-full border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:border-zinc-400 hover:shadow-sm transition-all">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </button>
          <div className="flex items-center gap-4">
            <div className="text-5xl">{isTie?"🤝":"👑"}</div>
            <div>
              <div className={`text-2xl font-bold ${isTie?"text-zinc-700 dark:text-zinc-300":isUserWinner?"text-emerald-700 dark:text-emerald-400":"text-violet-700 dark:text-violet-400"}`}>{winner}</div>
              <div className="text-xs text-zinc-400 mt-0.5">{isTie?"Tied across all categories":`Wins ${isUserWinner?uScore:fScore} / ${categories.length} categories${tieCount>0?` · ${tieCount} tied`:""}`}</div>
            </div>
          </div>
          <div className="text-[10px] text-zinc-400/70 mt-3 flex items-center gap-1"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Tap ⓘ for detailed breakdown</div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {categories.map(cat=>{
            const uB=cat.uVal>cat.fVal,fB=cat.fVal>cat.uVal,tie=cat.uVal===cat.fVal;
            return (
              <div key={cat.label} className={`rounded-xl p-3 border text-center ${uB?"border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-900/15":fB?"border-violet-200 dark:border-violet-800 bg-violet-50/80 dark:bg-violet-900/15":"border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50"}`}>
                <div className="text-[10px] text-zinc-400 font-medium mb-2">{cat.label}</div>
                <div className="flex items-center justify-center gap-1">
                  <div className="text-center"><div className={`text-sm font-bold ${uB?"text-emerald-600":"text-zinc-400"}`}>{cat.uVal||"—"}</div><div className="text-[9px] text-zinc-400 truncate max-w-[44px]">{userName}</div></div>
                  <div className="text-zinc-300 dark:text-zinc-600 text-xs mx-0.5">·</div>
                  <div className="text-center"><div className={`text-sm font-bold ${fB?"text-violet-600":"text-zinc-400"}`}>{cat.fVal||"—"}</div><div className="text-[9px] text-zinc-400 truncate max-w-[44px]">{friendName}</div></div>
                </div>
                <div className="mt-1.5">{uB&&<Badge text="▲" color="emerald"/>}{fB&&<Badge text="▲" color="violet"/>}{tie&&<Badge text="=" color="blue"/>}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 2. Streak ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">🔥 Streak Comparison</div>
        <div className="text-[11px] text-zinc-400 mb-4">Max streaks across both platforms</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {platform:"LeetCode",uS:ulc.streakStats.maxStreak,fS:flc.streakStats.maxStreak,uA:ulc.streakStats.totalActiveDays,fA:flc.streakStats.totalActiveDays,accent:"#F59E0B"},
            {platform:"Codeforces",uS:ucf.streakStats.maxStreak,fS:fcf.streakStats.maxStreak,uA:ucf.streakStats.totalActiveDays,fA:fcf.streakStats.totalActiveDays,accent:"#8B5CF6"},
          ].map(({platform,uS,fS,uA,fA,accent})=>{
            const total=uS+fS||1, uPct=(uS/total)*100, uL=uS>fS, fL=fS>uS;
            return (
              <div key={platform} className="rounded-xl border border-zinc-200/60 dark:border-zinc-700/40 p-4 bg-zinc-50/50 dark:bg-zinc-800/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">{platform}</span>
                  <span className="w-2.5 h-2.5 rounded-full" style={{background:accent}}/>
                </div>
                <div className="flex gap-3 mb-3">
                  <div className={`flex-1 rounded-lg p-3 text-center border ${uL?"border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800":"border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-700"}`}>
                    <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">{uS}<span className="text-sm font-normal text-zinc-400">d</span></div>
                    <div className="text-[10px] text-zinc-400 truncate">{userName}</div>
                    <div className="text-[9px] text-zinc-400">{uA} active</div>
                    {uL&&<div className="mt-1"><Badge text="🔥 Leads" color="emerald"/></div>}
                    {!uL&&!fL&&<div className="mt-1"><Badge text="Tied" color="blue"/></div>}
                  </div>
                  <div className={`flex-1 rounded-lg p-3 text-center border ${fL?"border-violet-200 bg-violet-50 dark:bg-violet-900/20 dark:border-violet-800":"border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-700"}`}>
                    <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">{fS}<span className="text-sm font-normal text-zinc-400">d</span></div>
                    <div className="text-[10px] text-zinc-400 truncate">{friendName}</div>
                    <div className="text-[9px] text-zinc-400">{fA} active</div>
                    {fL&&<div className="mt-1"><Badge text="🔥 Leads" color="violet"/></div>}
                  </div>
                </div>
                <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden flex">
                  <div className="h-full transition-all duration-700" style={{width:`${uPct}%`,background:UC}}/>
                  <div className="h-full transition-all duration-700" style={{width:`${100-uPct}%`,background:FC}}/>
                </div>
                <div className="flex justify-between text-[9px] text-zinc-400 mt-1"><span>{userName}</span><span>{friendName}</span></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 3. Bar Charts ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">📊 Problems Solved</div>
        <div className="text-[11px] text-zinc-400 mb-4">Hover bars to see exact values</div>
        {/* Shared legend */}
        <div className="flex gap-5 mb-5 px-2 py-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-100 dark:border-zinc-800 w-fit">
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><span className="w-3 h-3 rounded-sm" style={{background:UC}}/><span className="font-semibold">{userName}</span></span>
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><span className="w-3 h-3 rounded-sm" style={{background:FC}}/><span className="font-semibold">{friendName}</span></span>
        </div>
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2"><span className="w-2 h-2 rounded-full bg-amber-400"/><span className="text-xs font-semibold text-amber-700 dark:text-amber-400">LeetCode — Difficulty</span></div>
            <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-100 dark:border-zinc-800 px-2 pt-1 pb-0">
              <GroupedBarChart categories={["Easy","Medium","Hard","Total"]} userValues={[ulc.leetCodeQuestionStats.easy,ulc.leetCodeQuestionStats.medium,ulc.leetCodeQuestionStats.hard,ulc.leetCodeQuestionStats.total]} friendValues={[flc.leetCodeQuestionStats.easy,flc.leetCodeQuestionStats.medium,flc.leetCodeQuestionStats.hard,flc.leetCodeQuestionStats.total]} userColor={UC} friendColor={FC} userName={userName} friendName={friendName}/>
            </div>
          </div>
          {allCfR.length>0&&(
            <div>
              <div className="flex items-center gap-2 mb-2"><span className="w-2 h-2 rounded-full bg-violet-500"/><span className="text-xs font-semibold text-violet-700 dark:text-violet-400">Codeforces — by Rating</span></div>
              <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-100 dark:border-zinc-800 px-2 pt-1 pb-0">
                <GroupedBarChart categories={allCfR.map(r=>String(r))} userValues={allCfR.map(r=>ucf.codeForcesQuestionStats.find(s=>s.rating===r)?.solvedCount??0)} friendValues={allCfR.map(r=>fcf.codeForcesQuestionStats.find(s=>s.rating===r)?.solvedCount??0)} userColor={UC} friendColor={FC} userName={userName} friendName={friendName}/>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── 4. Rating Timeline ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">📈 Rating Timeline</div>
        <div className="text-[11px] text-zinc-400 mb-4">Hover chart to compare ratings at each contest date</div>
        {/* Legend */}
        <div className="flex gap-6 mb-5 px-3 py-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-100 dark:border-zinc-800 w-fit">
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><span className="inline-block w-8 h-0.5 rounded" style={{background:UC}}/><span className="font-semibold">{userName}</span></span>
          <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><svg width="32" height="4"><line x1="0" y1="2" x2="32" y2="2" stroke={FC} strokeWidth="2" strokeDasharray="7 4"/></svg><span className="font-semibold">{friendName}</span></span>
        </div>
        <div className="space-y-6">
          {[
            {title:"LeetCode",dot:"bg-amber-400",uPts:uLcPts,fPts:fLcPts,uR:uLcR,fR:fLcR},
            {title:"Codeforces",dot:"bg-violet-500",uPts:uCfPts,fPts:fCfPts,uR:uCfR,fR:fCfR},
          ].map(({title,dot,uPts,fPts,uR,fR})=>(
            <div key={title}>
              {/* Header */}
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-2"><span className={`w-2 h-2 rounded-full inline-block ${dot}`}/><span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{title} Rating</span></div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${uR>=fR?"bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800":"bg-zinc-50 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700"}`}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{background:UC}}/><span className="text-zinc-500 dark:text-zinc-400 font-normal text-[10px]">{userName}</span>
                    <span style={{color:uR>=fR?UC:"#71717a"}}>{uR||"—"}</span>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${fR>uR?"bg-violet-50 border-violet-200 dark:bg-violet-900/20 dark:border-violet-800":"bg-zinc-50 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700"}`}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{background:FC}}/><span className="text-zinc-500 dark:text-zinc-400 font-normal text-[10px]">{friendName}</span>
                    <span style={{color:fR>uR?FC:"#71717a"}}>{fR||"—"}</span>
                  </div>
                  {(uR>0||fR>0)&&<span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${uR>fR?"bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400":fR>uR?"bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400":"bg-zinc-100 text-zinc-500"}`}>{uR>fR?`+${uR-fR}`:fR>uR?`+${fR-uR}`:"tied"}</span>}
                </div>
              </div>
              {/* Full-width chart */}
              <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-100 dark:border-zinc-800 p-3">
                <DualRatingChart userPoints={uPts} friendPoints={fPts} userColor={UC} friendColor={FC} userName={userName} friendName={friendName}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 5. History Tables ── */}
      {[
        {title:"📅 LeetCode Contest History",uH:ulc.leetcodeContestsHistory,fH:flc.leetcodeContestsHistory,isLC:true},
        {title:"📅 Codeforces Contest History",uH:ucf.codeforcesContestsHistory,fH:fcf.codeforcesContestsHistory,isLC:false},
      ].map(({title,uH,fH,isLC})=>(
        <div key={title} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">{title}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[{label:userName,color:UC,history:uH},{label:friendName,color:FC,history:fH}].map(({label,color,history})=>(
              <div key={label}>
                <div className="flex items-center gap-2 mb-2"><span className="w-2 h-2 rounded-full" style={{background:color}}/><span className="text-xs font-semibold" style={{color}}>{label}</span></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead><tr className="border-b border-zinc-100 dark:border-zinc-800"><th className="pb-2 pr-3 text-zinc-400 font-semibold">Contest</th><th className="pb-2 pr-2 text-zinc-400 font-semibold text-right">Rank</th><th className="pb-2 text-zinc-400 font-semibold text-right">Rating</th></tr></thead>
                    <tbody>
                      {(history as any[]).map((c:any,i:number)=>{
                        const rating=isLC?c.rating:c.newRating, prev=(history as any[])[i+1];
                        const delta=isLC?(prev?c.rating-prev.rating:0):(c.newRating-c.oldRating);
                        return (
                          <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                            <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300 font-medium max-w-[120px] truncate">{isLC?c.title:c.contestName}</td>
                            <td className="py-2 pr-2 text-right text-zinc-400 font-mono">#{(isLC?c.ranking:c.rank)?.toLocaleString()}</td>
                            <td className="py-2 text-right"><span className="font-bold font-mono" style={{color}}>{rating}</span>{delta!==0&&<span className={`ml-1 text-[10px] ${delta>0?"text-emerald-500":"text-red-400"}`}>{delta>0?`+${delta}`:delta}</span>}</td>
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

// ─── Main Page ─────────────────────────────────────────────────────────────────
interface FriendPageProps { friendProfileId: string; userData: UserDataType; friendData: UserDataType; userDetails: UserDetails; friendDetails: UserDetails; }

export default function TryTwo({ friendProfileId, userData, friendData, userDetails, friendDetails }: FriendPageProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"profile"|"comparison">("profile");
  const userName = userDetails?.name||(session?.user as any)?.userId||"You";
  const friendName = friendDetails?.name||friendProfileId;
  return (
    <div className="min-h-screen bg-stone-100 dark:bg-zinc-950 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-zinc-400">Viewing:</span>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">@{friendProfileId}</span>
          </div>
          <div className="flex gap-1.5 p-1 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm w-fit">
            <button onClick={()=>setActiveTab("profile")} className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${activeTab==="profile"?"bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 shadow-sm":"text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}>👤 Friend Profile</button>
            <button onClick={()=>setActiveTab("comparison")} className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${activeTab==="comparison"?"bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400 shadow-sm":"text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}>⚔️ Compare</button>
          </div>
        </div>
        <div key={activeTab} style={{ animation: "fadeSlideIn 0.2s ease-out" }}>
          <style>{`@keyframes fadeSlideIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>
          {activeTab==="profile"&&<ProfileTab data={friendData} details={friendDetails} username={friendProfileId} currentUserEmail={userDetails.email} avatarUrl={(friendDetails as any)?.imageUrl}/>}
          {activeTab==="comparison"&&<ComparisonTab userData={userData} friendData={friendData} userName={userName} friendName={friendName}/>}
        </div>
      </div>
    </div>
  );
}