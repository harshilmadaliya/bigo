"use client";

import React, { createContext, useEffect, useRef } from "react";
import { Column } from "./types";

// Scoped per-chart hover state: each chart component wraps itself in its own
// <BarHoverContext.Provider>. Every bar / segment / background / value-label reads
// the hovered key and dims itself when it belongs to a different category.
export const BarHoverContext = createContext<string | null>(null);

// Shared per-member hover state between the "Last Contest Progress" list and the
// Rating bar chart above it: hovering a row highlights the delta (rating-change)
// sliver on that member's bar, dims the rest of that bar, and dims other bars.
export const RatingListHoverContext = createContext<{
  hovered: string | null;
  setHovered: (id: string | null) => void;
}>({
  hovered: null,
  setHovered: () => {},
});

export const ChartTooltip = React.memo(function ChartTooltip({
  active,
  payload,
  label,
  formatter,
  onHoverKeyChange,
}: any) {
  // The tooltip is recharts' source of truth for "which category is hovered" (it
  // fires on the chart wrapper's mousemove axis event, so it fires even between
  // bars). We mirror its active category into the chart's own BarHoverContext so
  // highlight/dim stays in sync. Guarded with a ref so we only call setState when
  // the key actually changes, not on every mousemove tick.
  const hoverKey =
    active && payload?.length
      ? (payload[0]?.payload?.__hoverKey ?? null)
      : null;
  const previousHover = useRef<string | null>(null);

  useEffect(() => {
    if (previousHover.current !== hoverKey) {
      previousHover.current = hoverKey;
      onHoverKeyChange?.(hoverKey);
    }
  }, [hoverKey, onHoverKeyChange]);

  if (!active || !payload?.length) return null;
  const header = label ?? payload[0]?.payload?.name ?? payload[0]?.name;
  const categoryColor = payload[0]?.payload?.__color ?? null;
  const colors = payload
    .map((p: any) => p.payload?.userColor ?? p.color ?? p.payload?.fill)
    .filter(Boolean);
  const userColor =
    colors.length > 0 && colors.every((c: string) => c === colors[0])
      ? colors[0]
      : null;
  const headerColor = categoryColor ?? userColor;

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-3 py-2 shadow-xl text-xs">
      {header != null && (
        <div
          className="font-semibold text-zinc-700 dark:text-zinc-200 mb-1"
          style={headerColor ? { color: headerColor } : undefined}
        >
          {header}
        </div>
      )}
      {payload.map((p: any, i: number) => (
        <div
          key={i}
          className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: p.color || p.fill }}
          />
          <span>{p.name}:</span>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {formatter ? formatter(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
});

export const TabGroup = React.memo(function TabGroup<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 p-1">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
            value === t.key
              ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-sm scale-100"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:scale-[1.03]"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}) as <T extends string>(props: {
  tabs: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) => React.ReactElement;

export const Card = React.memo(function Card({
  title,
  action,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mb-auto group rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-black/40 hover:border-zinc-300 dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-300 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
        <h2 className="text-[13px] font-bold uppercase tracking-wide text-zinc-800 dark:text-zinc-100">
          {title}
        </h2>
        {action}
      </div>
      {subtitle && (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
});

export const Legend = React.memo(function Legend({ columns }: { columns: Column[] }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center mt-4">
      {columns.map((c) => (
        <span
          key={c.userId}
          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-transparent transition-all duration-200 cursor-pointer hover:border-zinc-200 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 hover:scale-105"
        >
          <span
            className="w-2.5 h-2.5 rounded-sm inline-block"
            style={{ background: c.color }}
          />
          <span className="text-zinc-500 dark:text-zinc-400">{c.name}</span>
          {c.isOwner && (
            <span className="text-zinc-400 dark:text-zinc-600">(You)</span>
          )}
        </span>
      ))}
    </div>
  );
});

export const RatingDelta = React.memo(function RatingDelta({
  delta,
}: {
  delta: number | null;
}) {
  if (delta === null)
    return <span className="text-zinc-400 dark:text-zinc-600">—</span>;
  if (delta === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-semibold text-[11px]">
        ±0
      </span>
    );
  }
  const up = delta > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-semibold text-[11px] transition-transform duration-150 hover:scale-110 ${
        up
          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400"
      }`}
    >
      {up ? "▲" : "▼"} {Math.abs(delta)}
    </span>
  );
});
