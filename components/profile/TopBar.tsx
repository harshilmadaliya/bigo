"use client";

export default function TopBar() {
  return (
    <div className="flex items-center justify-between pb-9 border-b border-[var(--border-soft)] mb-9">
      <div className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] font-semibold text-[15px] tracking-[0.02em] text-[var(--text-dim)]">
        <span className="inline-block w-[7px] h-[7px] rounded-full bg-gradient-to-br from-[var(--lc)] to-[var(--cf)]" />
        devstats / profile
      </div>
      <div className="flex gap-7 text-[13px] text-[var(--text-faint)] font-mono">
        <span>overview</span>
        <span>compare</span>
        <span>activity</span>
      </div>
    </div>
  );
}
