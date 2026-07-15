"use client";

export default function TerminalLine({ userId }: { userId: string }) {
  return (
    <div className="font-mono text-[13px] text-[var(--text-dim)] bg-[var(--panel-2)] border border-[var(--border-soft)] rounded-[10px] px-4 py-3 mb-10 flex items-center gap-2.5 overflow-hidden">
      <span className="text-[var(--lc)]">$</span>
      fetch --user {userId} --platforms leetcode,codeforces --sync
      <span className="inline-block w-[7px] h-3.5 bg-[var(--text-dim)] ml-0.5 animate-[blink_1s_steps(1)_infinite]" />
    </div>
  );
}
