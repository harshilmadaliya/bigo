import React from "react";

const Page = async () => {
  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-16 sm:py-24">
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold">
            About{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
              DSA Tracker
            </span>
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Your all-in-one platform for tracking competitive programming progress.
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6">
            <h2 className="font-semibold text-lg mb-2">What is DSA Tracker?</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              DSA Tracker helps you monitor your LeetCode and Codeforces performance in one place.
              Track problems solved, rating changes, contest history, and compare your progress with friends.
            </p>
          </div>

          <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6">
            <h2 className="font-semibold text-lg mb-2">Features</h2>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {["Real-time stats from LeetCode & Codeforces", "Contest calendar with countdown", "Friend comparisons and leaderboards", "Detailed heatmaps and submission graphs", "Profile customization"].map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
