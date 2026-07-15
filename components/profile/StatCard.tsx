"use client";

import { useCountUp } from "@/lib/profile/useCountUp";

interface StatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accentColor?: string;
  className?: string;
}

export default function StatCard({ label, value, sub, accentColor, className = "" }: StatCardProps) {
  const isNumeric = typeof value === 'number';
  const count = isNumeric ? useCountUp(value) : 0;

  return (
    <div
      className={`rounded-[14px] border border-[var(--border)] bg-[var(--panel)] px-5 py-[18px] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-[3px] hover:border-[#33373d] hover:shadow-[0_12px_30px_rgba(0,0,0,0.35)] ${className}`}
    >
      <div className="font-mono text-[11.5px] text-[var(--text-faint)] uppercase tracking-[0.04em]">
        {label}
      </div>
      <div
        className="font-mono font-bold text-[28px] mt-1.5"
        style={{ color: accentColor || 'var(--text)' }}
      >
        {isNumeric ? count.toLocaleString() : value}
      </div>
      {sub && (
        <div className="text-xs text-[var(--text-dim)] mt-1">
          {sub}
        </div>
      )}
    </div>
  );
}
