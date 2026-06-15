export function CardSkeleton({ count = 1 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4 animate-pulse"
        >
          <div className="h-4 w-1/3 rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3 w-2/3 rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
      ))}
    </>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4 animate-pulse">
        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
          <div className="flex gap-4 items-start mb-4">
            <div className="w-16 h-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
          <div className="h-4 w-1/4 rounded bg-zinc-200 dark:bg-zinc-700 mb-4" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-700" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-zinc-300 dark:border-zinc-600 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-sm text-zinc-400 dark:text-zinc-500">Loading...</p>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="h-10 flex-1 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-10 w-20 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-10 w-20 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
        </div>
      ))}
    </div>
  );
}
