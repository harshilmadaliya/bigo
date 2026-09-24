"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, UserMinus, Users } from "lucide-react";

type Friend = {
  email: string | null;
  name: string | null;
  userId: string | null;
  image: string | null;
};

type FriendsSectionProps = {
  friendList: Friend[];
  isOwnProfile: boolean;
  onRemove: (friendEmail: string | null) => Promise<void>;
};

export default function FriendsSection({
  friendList,
  isOwnProfile,
  onRemove,
}: FriendsSectionProps) {
  const [removing, setRemoving] = useState<string | null>(null);

  const handleRemove = async (friendEmail: string | null) => {
    if (!friendEmail) return;
    setRemoving(friendEmail);
    await onRemove(friendEmail);
    setRemoving(null);
  };

  return (
    <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Users size={18} className="text-zinc-500 dark:text-zinc-400" />
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
          Friends
        </h2>
        <span className="text-xs text-zinc-400">({friendList.length})</span>
      </div>

      {friendList.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-6">
          No friends yet
        </p>
      ) : (
        <div className="space-y-2">
          {friendList.map((f, idx) => (
            <div
              key={f.email || idx}
              className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {f.name?.charAt(0) || "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {f.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    @{f.userId}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/friends/${f.userId}`}
                  className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text)] transition-colors duration-200 hover:bg-[var(--panel-2)] hover:border-[var(--text-faint)]"
                >
                  View
                </Link>
                {isOwnProfile && (
                  <button
                    onClick={() => handleRemove(f.email)}
                    disabled={removing === f.email}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] transition-colors duration-200 hover:bg-[var(--danger)] hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    {removing === f.email ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <UserMinus size={12} />
                    )}
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
