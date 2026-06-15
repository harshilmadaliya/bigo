import Image from "next/image";
import Link from "next/link";
import { UserDetails } from "@/types/UserDetailsType";

export default function ProfileHeader({
  userDetails,
  userProfile,
  session,
  lcStreak,
}: {
  userDetails: UserDetails;
  userProfile: string;
  session: any;
  lcStreak: { maxStreak: number };
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm p-6 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50">
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row gap-5">
        <div className="shrink-0">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 dark:from-amber-800/40 dark:to-amber-600/40 flex items-center justify-center overflow-hidden ring-2 ring-amber-300/50 dark:ring-amber-700/50">
              {userDetails.imageUrl && userDetails.imageUrl !== "None" ? (
                <Image
                  className="w-full h-full object-cover"
                  src={userDetails.imageUrl}
                  width={80}
                  height={80}
                  alt={userDetails.name || "User"}
                />
              ) : (
                <span className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {(userDetails.name || "U").charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mb-1">
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {userDetails.name || session?.user?.name || "User"}
            </h1>
            <span className="text-sm text-zinc-400">@{userProfile}</span>
          </div>
          <p className="text-xs text-zinc-400 mb-3">
            Member since{" "}
            {new Date(userDetails.createdAt).toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
            {userDetails.country && (
              <span className="flex items-center gap-1">
                <span className="text-zinc-400">📍</span>
                {userDetails.country}
              </span>
            )}
            {userDetails.college && (
              <span className="flex items-center gap-1">
                <span className="text-zinc-400">🎓</span>
                {userDetails.college}
                {userDetails.branch && ` · ${userDetails.branch}`}
                {userDetails.yearOfGraduation && ` · ${userDetails.yearOfGraduation}`}
              </span>
            )}
            <span className="flex items-center gap-1 text-emerald-500 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Active
            </span>
          </div>

          {userDetails.bio && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3 leading-relaxed max-w-lg">
              {userDetails.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40">
              LeetCode
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400 border border-violet-200/60 dark:border-violet-800/40">
              Codeforces
            </span>
            {lcStreak.maxStreak > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/40">
                🔥 {lcStreak.maxStreak}-day streak
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex flex-wrap gap-2">
          {[
            ["GitHub", userDetails.github],
            ["LinkedIn", userDetails.linkedin],
            ["Twitter", userDetails.twitter],
            ["Instagram", userDetails.instagram],
            ["Email", userDetails.email],
          ]
            .filter(([, v]) => v)
            .map(([plat, handle]) => (
              <a
                key={plat}
                href={handle}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
              >
                <span className="font-medium">{plat}</span>
                <span className="text-zinc-400 truncate max-w-[100px]">{handle}</span>
              </a>
            ))}
        </div>
      </div>

      {(session?.user as any)?.userId === userProfile && (
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <Link
            href="/profile/edit"
            className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Profile
          </Link>
        </div>
      )}
    </div>
  );
}
