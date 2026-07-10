"use client";

import { useState } from "react";
import { UserData } from "@/lib/profile/types";
import ComparisonCombineTab from "./ComparisonCombineTab";
import PlatformSection from "./PlatformSection";

interface PlatformComparisonProps {
  data: UserData;
}

type Tab = 'combine' | 'leetcode' | 'codeforces';

const TABS: { id: Tab; label: string; dataset: string }[] = [
  { id: 'combine', label: 'Combine', dataset: 'combine' },
  { id: 'leetcode', label: 'LeetCode', dataset: 'leetcode' },
  { id: 'codeforces', label: 'Codeforces', dataset: 'codeforces' },
];

export default function PlatformComparison({ data }: PlatformComparisonProps) {
  const [activeTab, setActiveTab] = useState<Tab>('combine');

  return (
    <div>
      <div
        className="section-label"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          margin: '52px 0 18px',
        }}
      >
        <span className="idx" style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: '12px', color: 'var(--text-faint)' }}>
          01
        </span>
        <h2 style={{ fontFamily: 'var(--font-space-grotesk)', fontSize: '20px', fontWeight: 600, margin: 0, color: 'var(--text)' }}>
          Platform comparison
        </h2>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-soft)' }} />
      </div>

      <div className="tabs" style={{ display: 'flex', gap: '8px', marginBottom: '22px' }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          let activeStyle: React.CSSProperties = {};
          if (isActive) {
            if (tab.id === 'leetcode') {
              activeStyle = { backgroundColor: 'var(--lc)', borderColor: 'var(--lc)', color: '#1a1204' };
            } else if (tab.id === 'codeforces') {
              activeStyle = { backgroundColor: 'var(--cf)', borderColor: 'var(--cf)', color: '#071824' };
            } else {
              activeStyle = { backgroundColor: 'var(--text)', borderColor: 'var(--text)', color: 'var(--bg)' };
            }
          }
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="tab-btn"
              data-tab={tab.id}
              style={{
                fontFamily: 'var(--font-jetbrains-mono)',
                fontSize: '13px',
                fontWeight: 600,
                padding: '9px 18px',
                borderRadius: '9px',
                border: '1px solid var(--border)',
                background: isActive ? activeStyle.backgroundColor : 'var(--panel)',
                color: isActive ? activeStyle.color : 'var(--text-dim)',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                ...(isActive ? {} : { hover: { borderColor: '#33373d', color: 'var(--text)' } }),
              }}
            >
              <span
                className="tab-dot"
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isActive ? (activeStyle.color === 'var(--bg)' ? 'var(--bg)' : '#1a1204') : 'var(--text-faint)',
                  display: 'inline-block',
                }}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        className="tab-content"
        style={{ display: 'block', animation: 'fadeIn 0.25s ease' }}
      >
        {activeTab === 'combine' && <ComparisonCombineTab data={data} />}
        {activeTab === 'leetcode' && (
          <>
            <div
              className="section-label"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginTop: 0,
                marginBottom: '18px',
              }}
            >
              <span
                className="platform-tag lc"
                style={{
                  fontFamily: 'var(--font-jetbrains-mono)',
                  fontSize: '11px',
                  padding: '3px 9px',
                  borderRadius: '100px',
                  fontWeight: 700,
                  backgroundColor: 'var(--lc-dim)',
                  color: 'var(--lc)',
                }}
              >
                {data.userId}
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-soft)' }} />
            </div>
            <PlatformSection platform="leetcode" data={data.leetcode} userId={data.userId} />
          </>
        )}
        {activeTab === 'codeforces' && (
          <>
            <div
              className="section-label"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginTop: 0,
                marginBottom: '18px',
              }}
            >
              <span
                className="platform-tag cf"
                style={{
                  fontFamily: 'var(--font-jetbrains-mono)',
                  fontSize: '11px',
                  padding: '3px 9px',
                  borderRadius: '100px',
                  fontWeight: 700,
                  backgroundColor: 'var(--cf-dim)',
                  color: 'var(--cf)',
                }}
              >
                {data.userId}
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-soft)' }} />
            </div>
            <PlatformSection platform="codeforces" data={data.codeforces} userId={data.userId} />
          </>
        )}
      </div>
    </div>
  );
}
