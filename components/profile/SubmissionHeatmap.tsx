"use client";

import { useMemo } from "react";

interface SubmissionHeatmapProps {
  data: Record<string, number>;
  accentColor: string;
  midColor: string;
  lowColor: string;
}

export default function SubmissionHeatmap({ data, accentColor, midColor, lowColor }: SubmissionHeatmapProps) {
  const cells = useMemo(() => {
    const safe = data ?? {};
    const keys = Object.keys(safe);
    if (keys.length === 0) return [];

    const timestamps = keys.map(Number);
    const minTs = Math.min(...timestamps);
    const maxTs = Math.max(...timestamps);
    const startDate = new Date(minTs * 1000);
    const endDate = new Date(maxTs * 1000);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const map = new Map(timestamps.map((ts) => [new Date(ts * 1000).toDateString(), safe[String(ts)]]));
    const maxCount = Math.max(...Object.values(safe), 1);

    const result: { date: string; count: number; color: string }[] = [];
    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const dateStr = cursor.toDateString();
      const count = map.get(dateStr) || 0;
      let color = 'var(--panel-2)';
      if (count > 0) {
        const ratio = count / maxCount;
        color = ratio > 0.66 ? accentColor : ratio > 0.33 ? midColor : lowColor;
      }
      result.push({ date: dateStr, count, color });
      cursor.setDate(cursor.getDate() + 1);
    }
    return result;
  }, [data, accentColor, midColor, lowColor]);

  if (cells.length === 0) {
    return (
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--border)' }}
      >
        <div style={{ fontSize: '12px', color: 'var(--text-faint)', fontFamily: 'var(--font-jetbrains-mono)' }}>
          No submission data
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="heatmap-wrap" style={{ overflowX: 'auto', paddingBottom: '4px' }}>
        <div
          className="heatmap"
          style={{
            display: 'grid',
            gridAutoFlow: 'column',
            gridTemplateRows: 'repeat(7, 11px)',
            gap: '3px',
          }}
        >
          {cells.map((cell, i) => (
            <div
              key={i}
              className="hm-cell"
              style={{
                width: '11px',
                height: '11px',
                borderRadius: '3px',
                backgroundColor: cell.color,
              }}
              title={`${cell.date}: ${cell.count} submissions`}
            />
          ))}
        </div>
      </div>
      <div
        className="heatmap-legend"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginTop: '10px',
          fontSize: '11px',
          color: 'var(--text-faint)',
          fontFamily: 'var(--font-jetbrains-mono)',
        }}
      >
        <span>less</span>
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--panel-2)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: lowColor }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: midColor }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: accentColor }} />
        <span>more</span>
      </div>
    </div>
  );
}
