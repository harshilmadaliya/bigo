"use client";

import dynamic from "next/dynamic";

const WorkspaceDashboard = dynamic(
  () => import("@/components/workspace/WorkspaceDashboard"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-zinc-300 dark:border-zinc-600 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-sm text-zinc-400 dark:text-zinc-500">Loading workspace...</p>
        </div>
      </div>
    ),
  }
);

export default function WorkspacePage() {
  return <WorkspaceDashboard />;
}
