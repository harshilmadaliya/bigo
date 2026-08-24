"use client";

import { useCallback, useMemo, useState } from "react";

export type TimelineRange = { startIndex: number; endIndex: number };

export type TimelineZoomSeries = {
  key: string;
  yAxisId: string;
};

export type ZoomDomain = [number, number] | ["auto", "auto"];

// One timeline row: a shared true-timestamp `t`, an optional contest title,
// and any number of per-series values that may be `null` (contest skipped).
export type TimelineDataRow = {
  [key: string]: number | string | null | undefined;
};

const DAY_MS = 86400000;

// Shared zoom/domain engine behind every contest-rating timeline chart.
// Mirrors the workshop page behavior: a contiguous contest window held as
// data indices, a true-timestamp x-window padded by ±1 day, and per-Y-axis
// domains recomputed over only the rows currently inside the window so that
// zooming in also rescales vertically.
export function useTimelineZoom(
  data: TimelineDataRow[],
  series: TimelineZoomSeries[],
  yPad = 0.08,
) {
  const lastIndex = Math.max(0, data.length - 1);

  // Visible contest window as data indices. Full range = no zoom.
  const [range, setRange] = useState<TimelineRange>({
    startIndex: 0,
    endIndex: lastIndex,
  });

  // True while a handle/selection is being dragged, or a wheel-pan is in
  // flight. Used to strip the line-redraw animation so every commit shows up
  // immediately instead of queuing behind an in-progress transition.
  const [isDragging, setIsDragging] = useState(false);

  // Keep the window valid if the dataset length changes under us.
  const view = {
    startIndex: Math.max(0, Math.min(range.startIndex, lastIndex)),
    endIndex: Math.max(0, Math.min(range.endIndex, lastIndex)),
  };
  const isZoomed = view.startIndex > 0 || view.endIndex < lastIndex;

  const xDomain = useMemo<[number, number]>(() => {
    const startT = (data[view.startIndex]?.t as number) ?? (data[0]?.t as number) ?? 0;
    const endT = (data[view.endIndex]?.t as number) ?? (data[lastIndex]?.t as number) ?? 0;
    return [startT - DAY_MS, endT + DAY_MS];
  }, [data, view.startIndex, view.endIndex, lastIndex]);

  // Per-Y-axis domain over only the visible rows. Points outside the band are
  // clipped by the chart via allowDataOverflow.
  const yDomains = useMemo<Record<string, ZoomDomain>>(() => {
    const keysByAxis = new Map<string, string[]>();
    for (const s of series) {
      const keys = keysByAxis.get(s.yAxisId) ?? [];
      keys.push(s.key);
      keysByAxis.set(s.yAxisId, keys);
    }

    const results: Record<string, ZoomDomain> = {};
    for (const [axisId, keys] of keysByAxis) {
      let min = Infinity;
      let max = -Infinity;
      for (let i = view.startIndex; i <= view.endIndex; i += 1) {
        const row = data[i];
        if (!row) continue;
        for (const k of keys) {
          const v = row[k];
          if (typeof v === "number") {
            if (v < min) min = v;
            if (v > max) max = v;
          }
        }
      }
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        results[axisId] = ["auto", "auto"];
        continue;
      }
      if (min === max) {
        min -= 1;
        max += 1;
      }
      const pad = (max - min) * yPad;
      results[axisId] = [Math.floor(min - pad), Math.ceil(max + pad)];
    }
    return results;
  }, [data, series, view.startIndex, view.endIndex, yPad]);

  const reset = useCallback(() => {
    setRange({ startIndex: 0, endIndex: lastIndex });
  }, [lastIndex]);

  const handleRangeChange = useCallback((r: TimelineRange) => {
    setRange(r);
  }, []);

  return {
    range,
    view,
    isZoomed,
    isDragging,
    lastIndex,
    handleRangeChange,
    setIsDragging,
    reset,
    xDomain,
    yDomains,
  };
}