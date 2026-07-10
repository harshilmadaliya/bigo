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
      className={`stat-card ${className}`}
      style={{
        backgroundColor: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '18px 20px',
        transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.borderColor = '#33373d';
        e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.35)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      <div style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: '11.5px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-jetbrains-mono)',
          fontWeight: 700,
          fontSize: '28px',
          marginTop: '6px',
          color: accentColor || 'var(--text)',
        }}
      >
        {isNumeric ? count.toLocaleString() : value}
      </div>
      {sub && (
        <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
