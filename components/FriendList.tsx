"use client";

import { useEffect, useState } from "react";
import { CardSkeleton } from "./LoadingSkeleton";
import Link from "next/link";

export default function FriendList({ email }: any) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFriends = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/friends/list?email=${email}`);
      const data = await res.json();
      setFriends(data.friends);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  const removeFriend = async (friendEmail: string) => {
    await fetch("/api/friends/remove", {
      method: "DELETE",
      body: JSON.stringify({ userEmail: email, friendEmail }),
    });
    fetchFriends();
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
        <h2 className="font-semibold mb-4">Your Friends</h2>
        <CardSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
      <h2 className="font-semibold mb-4">Your Friends</h2>

      {friends.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-6">
          No friends yet. Discover new friends!
        </p>
      ) : (
        <div className="space-y-2">
          {friends.map((f: any) => (
            <div
              key={f.email}
              className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {f.name?.charAt(0) || "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{f.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">@{f.userId}</p>
                </div>
              </div>

              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/friends/${f.userId}`}
                  className="text-xs px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
                >
                  View
                </Link>
                <button
                  onClick={() => removeFriend(f.email)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20 transition-all duration-200 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
