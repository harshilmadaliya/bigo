"use client";

export default function ProfileDataSkeleton() {
  return (
    <div className="animate-pulse">
      {/* StatOverviewStrip — 4 stat cards */}
      <div className="grid grid-cols-4 gap-3.5 max-md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 space-y-3"
          >
            <div className="h-3 w-16 rounded bg-zinc-300 dark:bg-zinc-600" />
            <div className="h-8 w-20 rounded bg-zinc-300 dark:bg-zinc-600" />
            <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
          </div>
        ))}
      </div>

      {/* MomentumSection heading */}
      <div className="flex items-center gap-2.5 mb-[18px] mt-[52px]">
        <div className="h-3 w-6 rounded bg-zinc-300 dark:bg-zinc-600" />
        <div className="h-5 w-28 rounded bg-zinc-300 dark:bg-zinc-600" />
        <div className="flex-1 h-px bg-[var(--border-soft)]" />
      </div>

      {/* MomentumSection — 2 contest cards */}
      <div className="grid grid-cols-2 gap-3.5 mb-9 max-md:grid-cols-1">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 space-y-3"
          >
            <div className="h-3 w-20 rounded bg-zinc-300 dark:bg-zinc-600" />
            <div className="h-6 w-32 rounded bg-zinc-300 dark:bg-zinc-600" />
            <div className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-24 rounded-lg bg-zinc-200 dark:bg-zinc-700" />
          </div>
        ))}
      </div>

      {/* PlatformComparison heading */}
      <div className="flex items-center gap-2.5 mb-[18px] mt-[52px]">
        <div className="h-3 w-6 rounded bg-zinc-300 dark:bg-zinc-600" />
        <div className="h-5 w-40 rounded bg-zinc-300 dark:bg-zinc-600" />
        <div className="flex-1 h-px bg-[var(--border-soft)]" />
      </div>

      {/* PlatformComparison — 3 tab buttons */}
      <div className="flex gap-2 mb-[22px]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 rounded-[9px] bg-zinc-300 dark:bg-zinc-600"
          />
        ))}
      </div>

      {/* PlatformComparison — chart area */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 space-y-3">
        <div className="h-3 w-32 rounded bg-zinc-300 dark:bg-zinc-600" />
        <div className="h-48 rounded-lg bg-zinc-200 dark:bg-zinc-700" />
        <div className="flex gap-2">
          <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
      </div>
    </div>
  );
}
