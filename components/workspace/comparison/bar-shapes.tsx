"use client";

import React, { useContext } from "react";
import { Rectangle } from "recharts";
import { AXIS_STYLE } from "./constants";
import { BarHoverContext } from "./ui";

// ---------------------------------------------------------------------------
// Interactive bar shape: on hover the bar widens and lifts with a soft shadow.
// ---------------------------------------------------------------------------
export function InteractiveRect(props: any) {
  const {
    x,
    y,
    width,
    height,
    fill,
    radius,
    isActive,
    anchor = "center",
    payload,
  } = props;

  const hovered = useContext(BarHoverContext);
  const dimmed = hovered != null && hovered !== payload?.__hoverKey;

  if (width == null || height == null || width <= 0 || height <= 0) return null;

  const originX =
    anchor === "right" ? "100%" : anchor === "left" ? "0%" : "50%";
  const scaleX = anchor === "none" ? 1 : isActive ? 1.025 : 1;
  const scaleY = isActive ? 1.018 : 1;

  return (
    <g
      style={{
        transformBox: "fill-box",
        transformOrigin: `${originX} 100%`,
        transform: `scale(${scaleX}, ${scaleY})`,
        transition:
          "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), filter 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: dimmed ? 0.35 : 1,
        filter: isActive
          ? "brightness(1.07) drop-shadow(0 4px 10px rgba(0,0,0,0.22))"
          : "brightness(1) drop-shadow(0 0 0 rgba(0,0,0,0))",
        cursor: "pointer",
      }}
    >
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={height}
        radius={radius}
        fill={fill}
      />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Stacked segment shape: never grows (a growing middle segment would overlap the
// segment above it), so hover only brightens + shadows the hovered segment.
// ---------------------------------------------------------------------------
export const StackedSegmentRect = React.memo(function StackedSegmentRect(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  radius?: number | [number, number, number, number];
  isActive?: boolean;
  payload?: { __hoverKey?: string };
}) {
  const { x, y, width, height, fill, radius, isActive, payload } = props;

  const hovered = useContext(BarHoverContext);
  const dimmed = hovered != null && hovered !== payload?.__hoverKey;

  if (width == null || height == null || width <= 0 || height <= 0) return null;

  return (
    <g
      style={{
        transformBox: "fill-box",
        transformOrigin: "50% 50%",
        transition:
          "filter 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: dimmed ? 0.35 : 1,
        filter: isActive
          ? "brightness(1.07) drop-shadow(0 4px 10px rgba(0,0,0,0.22))"
          : "brightness(1) drop-shadow(0 0 0 rgba(0,0,0,0))",
        cursor: "pointer",
      }}
    >
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={height}
        radius={radius}
        fill={fill}
      />
    </g>
  );
});

// ---------------------------------------------------------------------------
// Bar `background` renderer: a light, full-height column in the user's color
// behind each user's bars.
// ---------------------------------------------------------------------------
export const LightBackground = React.memo(function LightBackground(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number | [number, number, number, number];
  payload?: {
    userColor?: string;
    leetcode?: number;
    codeforces?: number;
    __hoverKey?: string;
  };
}) {
  const { x, y, width, height, radius, payload } = props;

  const hovered = useContext(BarHoverContext);
  const dimmed = hovered != null && hovered !== payload?.__hoverKey;

  if ((payload?.leetcode || 0) + (payload?.codeforces || 0) <= 0) return null;

  return (
    <Rectangle
      x={x ?? 0}
      y={y ?? 0}
      width={width ?? 0}
      height={height ?? 0}
      radius={radius}
      fill={payload?.userColor}
      opacity={dimmed ? 0.05 : 0.16}
      style={{ transition: "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)" }}
    />
  );
});

// ---------------------------------------------------------------------------
// Custom LabelList content for stacked bars: renders the summed total of a stack
// above the bar. This does NOT read hover context, so it never re-renders (and
// never re-mounts/animates) just because a sibling/other chart's hover changed —
// this was the source of the visible "jump" on hover.
// ---------------------------------------------------------------------------
export const StackTotalLabel = React.memo(function StackTotalLabel(props: {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  value?: unknown;
  hideZero?: boolean;
}) {
  const { x, y, width, value, hideZero } = props;
  const total = Number(value);

  if (x == null || y == null || width == null || Number.isNaN(total))
    return null;
  if (hideZero && total <= 0) return null;

  const label = total.toLocaleString();
  const cx = Number(x) + Number(width) / 2;
  const cy = Number(y) - 18;

  return (
    <text
      x={cx}
      y={cy}
      className="fill-zinc-700 dark:fill-zinc-200"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight={400}
    >
      {label}
    </text>
  );
});

// Renders X-axis category labels in the category's own color (from each row's
// `__color`), falling back to the shared axis grey when absent.
export const CategoryAxisTick = React.memo(function CategoryAxisTick(props: {
  x?: number;
  y?: number;
  payload?: { value?: string | number };
  data?: Record<string, any>[];
  dataKeyX?: string;
}) {
  const { x, y, payload, data, dataKeyX } = props;
  const value = payload?.value;
  const entry = dataKeyX
    ? data?.find((d) => String(d[dataKeyX]) === String(value))
    : undefined;
  const color = entry?.__color || AXIS_STYLE.fill;

  if (x == null || y == null || value == null) return null;

  return (
    <text
      x={x}
      y={y}
      dy={16}
      textAnchor="middle"
      fontSize={11}
      fontWeight={600}
      fill={color}
    >
      {value}
    </text>
  );
});
