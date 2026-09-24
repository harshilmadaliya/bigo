import Link from "next/link";

const Page = async () => {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50/50 to-purple-50/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 dark:bg-indigo-500/5 rounded-full blur-3xl" />

        <div className="relative max-w-5xl mx-auto px-4 py-24 sm:py-32">
          <div className="text-center space-y-6">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
              Track Your
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                {" "}DSA Journey
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              Monitor your LeetCode and Codeforces progress, compete with friends, and stay on top of upcoming contests.
            </p>
            <div className="flex items-center justify-center gap-4 pt-4">
              <Link
                href="/login"
                className="px-6 py-3 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold shadow-[var(--shadow-sm)] transition-colors duration-200 hover:bg-[var(--btn-primary-hover)] hover:shadow-[var(--shadow-md)] active:bg-[var(--btn-primary-active)] active:shadow-[var(--shadow-sm)]"
              >
                Get Started
              </Link>
              <Link
                href="/contest"
                className="px-6 py-3 rounded-xl border border-[var(--border)] text-[var(--text)] font-semibold transition-colors duration-200 hover:bg-[var(--panel-2)] hover:border-[var(--text-faint)]"
              >
                View Contests
              </Link>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: "LeetCode", desc: "Track problems solved, rating, and contest performance", color: "from-amber-500 to-orange-500" },
              { title: "Codeforces", desc: "Monitor rating changes, submissions, and streak stats", color: "from-violet-500 to-purple-500" },
              { title: "Friends", desc: "Compare progress and compete on leaderboards", color: "from-emerald-500 to-teal-500" },
            ].map((item, i) => (
              <div
                key={i}
                className="group rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50 hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} mb-4`} />
                <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Page;
