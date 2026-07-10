"use client";

export default function TerminalLine({ userId }: { userId: string }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-jetbrains-mono)',
        fontSize: '13px',
        color: 'var(--text-dim)',
        backgroundColor: 'var(--panel-2)',
        border: '1px solid var(--border-soft)',
        borderRadius: '10px',
        padding: '12px 16px',
        marginBottom: '40px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        overflow: 'hidden',
      }}
    >
      <span style={{ color: 'var(--lc)' }}>$</span>
      fetch --user {userId} --platforms leetcode,codeforces --sync
      <span
        style={{
          display: 'inline-block',
          width: '7px',
          height: '14px',
          backgroundColor: 'var(--text-dim)',
          marginLeft: '2px',
          animation: 'blink 1s steps(1) infinite',
        }}
      />
    </div>
  );
}
