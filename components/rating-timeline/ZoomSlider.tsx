"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { TimelineRange } from "./useTimelineZoom";

const SLIDER_HEIGHT = 28;
const HANDLE_WIDTH = 4;

type DragMode = "start" | "end" | "pan" | null;

export type ZoomSliderVariant = "workspace" | "singlePlatformProfile" | "combinePlatformProfile";

// A self-contained two-handle zoom slider, styled after MUI X Charts'
// ChartsZoomSlider and the workshop page's rating timeline: a plain track +
// two full-height line handles + a highlighted selection, no mini data preview.
// Every pointermove commits the new range straight to state — no debounce, so
// the chart above updates on the same frame the pointer moves.
export function ZoomSlider({
  lastIndex,
  range,
  onChange,
  onDragStateChange,
  variant = "workspace",
}: {
  lastIndex: number;
  range: TimelineRange;
  onChange: (r: TimelineRange) => void;
  onDragStateChange: (dragging: boolean) => void;
  variant?: ZoomSliderVariant;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    mode: DragMode;
    pointerId: number;
    originClientX: number;
    originStart: number;
    originEnd: number;
  } | null>(null);
  const [dragMode, setDragMode] = useState<DragMode>(null);

  const isProfile = variant === "singlePlatformProfile" || variant === "combinePlatformProfile" || variant === "workspace";

  const indexFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track || lastIndex <= 0) return 0;
      const rect = track.getBoundingClientRect();
      const fraction = (clientX - rect.left) / rect.width;
      const clamped = Math.max(0, Math.min(1, fraction));
      return Math.round(clamped * lastIndex);
    },
    [lastIndex],
  );

  const beginDrag = useCallback(
    (mode: DragMode, e: React.PointerEvent) => {
      if (mode == null) return;
      dragRef.current = {
        mode,
        pointerId: e.pointerId,
        originClientX: e.clientX,
        originStart: range.startIndex,
        originEnd: range.endIndex,
      };
      setDragMode(mode);
      onDragStateChange(true);
      e.stopPropagation();
    },
    [range.startIndex, range.endIndex, onDragStateChange],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const track = trackRef.current;
      if (!drag || !track) return;

      if (drag.mode === "start") {
        const idx = indexFromClientX(e.clientX);
        onChange({
          startIndex: Math.min(idx, drag.originEnd),
          endIndex: Math.max(idx, drag.originEnd),
        });
      } else if (drag.mode === "end") {
        const idx = indexFromClientX(e.clientX);
        onChange({
          startIndex: Math.min(drag.originStart, idx),
          endIndex: Math.max(drag.originStart, idx),
        });
      } else if (drag.mode === "pan") {
        const rect = track.getBoundingClientRect();
        const deltaFraction = (e.clientX - drag.originClientX) / rect.width;
        const deltaIndex = Math.round(deltaFraction * lastIndex);
        const windowSize = drag.originEnd - drag.originStart;
        let nextStart = drag.originStart + deltaIndex;
        let nextEnd = drag.originEnd + deltaIndex;
        if (nextStart < 0) {
          nextStart = 0;
          nextEnd = windowSize;
        }
        if (nextEnd > lastIndex) {
          nextEnd = lastIndex;
          nextStart = lastIndex - windowSize;
        }
        onChange({ startIndex: nextStart, endIndex: nextEnd });
      }
    };
    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setDragMode(null);
      onDragStateChange(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [indexFromClientX, lastIndex, onChange, onDragStateChange]);

  // Wheel-to-pan directly on the slider track, live — same immediate-commit
  // path as drag.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onWheel = (e: WheelEvent) => {
      if (lastIndex < 1) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      e.preventDefault();
      const windowSize = range.endIndex - range.startIndex;
      const step = Math.max(1, Math.round(windowSize * 0.08));
      const dir = delta > 0 ? 1 : -1;
      let nextStart = range.startIndex + step * dir;
      let nextEnd = range.endIndex + step * dir;
      if (nextStart < 0) {
        nextEnd -= nextStart;
        nextStart = 0;
      }
      if (nextEnd > lastIndex) {
        nextStart -= nextEnd - lastIndex;
        nextEnd = lastIndex;
      }
      onChange({ startIndex: Math.max(0, nextStart), endIndex: nextEnd });
    };
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, [lastIndex, range.startIndex, range.endIndex, onChange]);

  const startPct = lastIndex > 0 ? (range.startIndex / lastIndex) * 100 : 0;
  const endPct = lastIndex > 0 ? (range.endIndex / lastIndex) * 100 : 100;

  return (
    <div
      ref={trackRef}
      className={`relative select-none touch-none rounded-md ${
        isProfile ? "" : "bg-[var(--bg)] "
      }`}
      style={{
        height: SLIDER_HEIGHT,
        background: isProfile ? "var(--panel-2)" : undefined,
      }}
    >
      {/* selected range */}
      <div
        className={`absolute top-0 bottom-0 cursor-grab active:cursor-grabbing ${
          isProfile
            ? ""
            : "bg-[var(--timeline-accent)]/15 border-y border-[var(--timeline-accent)]/20"
          }`}
        style={{
          left: `${startPct}%`,
          right: `${100 - endPct}%`,
          ...(isProfile
            ? {
                background: "color-mix(in srgb, var(--timeline-accent) 10%, transparent)",
                borderTop: "color-mix(in srgb, var(--timeline-accent) 30%, transparent)",
                borderBottom: "color-mix(in srgb, var(--timeline-accent) 30%, transparent)",
              }
            : {}),
        }}
        onPointerDown={(e) => beginDrag("pan", e)}
      />

      {/* start handle */}
      <div
        className={`absolute top-0 bottom-0 cursor-ew-resize transition-transform ${
          isProfile ? "" : "rounded-sm bg-[var(--timeline-accent)]"
        }`}
        style={{
          left: `${startPct}%`,
          width: HANDLE_WIDTH,
          transform: `translateX(-50%) scaleX(${
            dragMode === "start" ? 1.5 : 1
          })`,
          ...(isProfile
            ? {
                background: "var(--timeline-accent, rgb(99 102 241))",
              }
            : {}),
        }}
        onPointerDown={(e) => beginDrag("start", e)}
      />

      {/* end handle */}
      <div
        className={`absolute top-0 bottom-0 cursor-ew-resize transition-transform ${
          isProfile ? "" : "rounded-sm bg-[var(--timeline-accent)]"
        }`}
        style={{
          left: `${endPct}%`,
          width: HANDLE_WIDTH,
          transform: `translateX(-50%) scaleX(${
            dragMode === "end" ? 1.5 : 1
          })`,
          ...(isProfile
            ? {
                background: "var(--timeline-accent, rgb(99 102 241))",
              }
            : {}),
        }}
        onPointerDown={(e) => beginDrag("end", e)}
      />
    </div>
  );
}