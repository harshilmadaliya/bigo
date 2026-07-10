"use client";

export default function TopBar() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '36px',
        borderBottom: '1px solid var(--border-soft)',
        marginBottom: '36px',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-space-grotesk)',
          fontWeight: 600,
          fontSize: '15px',
          letterSpacing: '0.02em',
          color: 'var(--text-dim)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--lc), var(--cf))',
            display: 'inline-block',
          }}
        />
        devstats / profile
      </div>
      <div
        style={{
          display: 'flex',
          gap: '28px',
          fontSize: '13px',
          color: 'var(--text-faint)',
          fontFamily: 'var(--font-jetbrains-mono)',
        }}
      >
        <span>overview</span>
        <span>compare</span>
        <span>activity</span>
      </div>
    </div>
  );
}
