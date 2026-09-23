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
    <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)]/95 backdrop-blur px-3 py-2 shadow-xl text-xs">
      {header != null && (
        <div
          className="font-semibold text-[var(--text)] mb-1"
          style={headerColor ? { color: headerColor } : undefined}
        >
          {header}
        </div>
      )}
      {payload.map((p: any, i: number) => (
        <div
          key={i}
          className="flex items-center gap-2 text-[var(--text-dim)]"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: p.color || p.fill }}
          />
          <span>{p.name}:</span>
          <span className="font-semibold text-[var(--text)]">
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
    <div className="inline-flex items-center gap-1 rounded-xl bg-[var(--panel-2)] border border-[var(--border)] p-1">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
            value === t.key
              ? "bg-[var(--panel)] text-[var(--text)] shadow-sm scale-100"
              : "text-[var(--text-faint)] hover:text-[var(--text)] hover:scale-[1.03]"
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
      className={`mb-auto group rounded-2xl bg-[var(--panel)]  border-[var(--border)] p-5 shadow-sm hover:shadow-xl hover:shadow-black/[0.06] hover:border-[var(--text-faint)] hover:-translate-y-0.5 transition-all duration-300 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
        <h2 className="text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
          {title}
        </h2>
        {action}
      </div>
      {subtitle && (
        <p className="text-xs text-[var(--text-faint)] mb-4">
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
          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-transparent transition-all duration-200 cursor-pointer hover:border-[var(--border)] hover:bg-[var(--panel-2)] hover:scale-105"
        >
          <span
            className="w-2.5 h-2.5 rounded-sm inline-block"
            style={{ background: c.color }}
          />
          <span className="text-[var(--text-faint)]">{c.name}</span>
          {c.isOwner && (
            <span className="text-[var(--text-faint)]/70">(You)</span>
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
    return <span className="text-[var(--text-faint)]">—</span>;
  if (delta === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--panel-2)] text-[var(--text-faint)] font-semibold text-[11px]">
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