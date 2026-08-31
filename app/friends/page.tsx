"use client";

import UserRelactionCard from "@/components/UserRelactionCard";
import { UserFriendsTypes } from "@/types/UserFriendsTypes";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { PageSkeleton, CardSkeleton } from "@/components/LoadingSkeleton";
import { useDebounce } from "@/hooks/useDebounce";

type FriendType = {
  users: UserFriendsTypes[];
};

export default function FriendsPage() {
  const [users, setUsers] = useState([] as UserFriendsTypes[]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("username");
  const [searching, setSearching] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const { data: session, status } = useSession();
  const debouncedSearch = useDebounce(search, 400);

  const fetchUsers = async (
    searchValue: string,
    modeValue: string,
    signal?: AbortSignal
  ) => {
    setSearching(true);
    try {
      const res = await axios.get(
        `/api/users/discover?search=${searchValue}&mode=${modeValue}&currentUser=${session?.user?.email}`,
        { signal }
      );
      const data = (await res.data) as FriendType;
      setUsers(data.users);
    } catch (err) {
      if (axios.isCancel(err)) return;
      throw err;
    } finally {
      if (!signal?.aborted) {
        setSearching(false);
      }
    }
  };

  useEffect(() => {
    if (status === "loading") return;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    fetchUsers(debouncedSearch, mode, controller.signal);

    return () => controller.abort();
  }, [debouncedSearch, status]);

  if (status === "loading") {
    return <PageSkeleton />;
  }

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold">Find Friends</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Discover and connect with other DSA enthusiasts
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative sm:w-40">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-xl bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] px-4 py-2.5 pr-6 text-sm appearance-none cursor-pointer outline-none hover:border-[var(--text-faint)] focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
            >
              <option value="username">Username</option>
              <option value="institute">Institute</option>
            </select>
            <svg
              className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[var(--text-faint)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchUsers(search, mode)}
            placeholder= {mode === "username" ? "Search by username..." : "Search by collage name..."}
            className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
          />

          <button
            onClick={() => fetchUsers(search, mode)}
            disabled={searching}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {searching ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Searching
              </span>
            ) : (
              "Search"
            )}
          </button>
        </div>

        {searching ? (
          <div className="space-y-3">
            <CardSkeleton count={3} />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">No users found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {users.map((user: UserFriendsTypes) => (
              <UserRelactionCard key={user.email} user={user} myEmail={session?.user?.email} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
