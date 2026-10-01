"use client";

import UserRelactionCard from "@/components/UserRelactionCard";
import { UserFriendsTypes } from "@/types/UserFriendsTypes";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import CardSkeleton from "@/components/CardSkeleton";
import { useDebounce } from "@/hooks/useDebounce";
import BigOLoader from "@/components/BigOLoader";

type FriendType = {
  users: UserFriendsTypes[];
};

export default function FriendsPage() {
  const [users, setUsers] = useState<UserFriendsTypes[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("username");
  const [searching, setSearching] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const { data: session, status } = useSession();
  const debouncedSearch = useDebounce(search, 400);

  const fetchUsers = async (
    searchValue: string,
    modeValue: string,
    signal?: AbortSignal,
  ) => {
    setSearching(true);

    try {
      const res = await axios.get(
        `/api/users/discover?search=${searchValue}&mode=${modeValue}&currentUser=${session?.user?.email}`,
        { signal },
      );

      const data = (await res.data) as FriendType;
      setUsers(data.users);
    } catch (err) {
      if (axios.isCancel(err)) return;
      console.error("Failed to fetch users:", err);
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
  }, [debouncedSearch, mode, status]);

  if (status === "loading") {
    return <BigOLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="mb-6 animate-[fadeIn_350ms_ease-out]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-faint)]">
                Community
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Find Friends
              </h1>

              <p className="mt-1.5 max-w-lg text-sm text-[var(--text-faint)]">
                Discover and connect with other DSA enthusiasts.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[10px] font-medium text-[var(--text-faint)] shadow-[var(--shadow-sm)] sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
              Discover people
            </div>
          </div>
        </header>

        {/* Search */}
        <section
          className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-sm)] animate-[fadeIn_400ms_ease-out_both]"
          style={{ animationDelay: "70ms" }}
        >
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--panel-2)]">
              <svg
                className="h-3.5 w-3.5 text-[var(--text-faint)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </div>

            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                Search users
              </p>
              <p className="text-[10px] text-[var(--text-faint)]">
                Find someone by username or institute
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            {/* Search mode */}
            <div className="relative sm:w-40">
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--panel-2)] px-3.5 py-2.5 pr-8 text-sm text-[var(--text)] outline-none shadow-[var(--shadow-sm)] transition-all duration-150 ease-out hover:border-[var(--text-faint)] hover:shadow-[var(--shadow-md)] focus:border-[var(--timeline-accent)] cursor-pointer"
              >
                <option value="username">Username</option>
                <option value="institute">Institute</option>
              </select>

              <svg
                className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-faint)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>

            {/* Search input */}
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-faint)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    fetchUsers(search, mode);
                  }
                }}
                placeholder={
                  mode === "username"
                    ? "Search by username..."
                    : "Search by college name..."
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel-2)] py-2.5 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] outline-none shadow-[var(--shadow-sm)] transition-all duration-150 ease-out hover:border-[var(--text-faint)] hover:shadow-[var(--shadow-md)] focus:border-[var(--timeline-accent)] focus:shadow-[var(--shadow-md)]"
              />
            </div>

            {/* Search button */}
            <button
              onClick={() => fetchUsers(search, mode)}
              disabled={searching}
              className="
    inline-flex items-center justify-center gap-2
    rounded-xl
    bg-[var(--btn-primary-bg)]
    px-5 py-2.5
    text-sm font-semibold
    text-[var(--btn-primary-text)]
    shadow-[var(--shadow-sm)]
    transition-all duration-150 ease-out

    hover:bg-[var(--timeline-accent)]
    hover:text-white
    hover:shadow-[var(--shadow-md)]

    active:bg-[var(--timeline-accent)]
    active:text-white
    active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]

    disabled:cursor-not-allowed
    disabled:bg-[var(--panel-2)]
    disabled:text-[var(--text-faint)]
    disabled:shadow-none

    cursor-pointer
  "
            >
              {searching ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Searching
                </>
              ) : (
                <>
                  Search
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Results heading */}
        {!searching && users.length > 0 && (
          <div
            className="mt-6 mb-3 flex items-center justify-between animate-[fadeIn_400ms_ease-out_both]"
            style={{ animationDelay: "120ms" }}
          >
            <div>
              <p className="text-xs font-bold text-[var(--text)]">People</p>
              <p className="mt-0.5 text-[10px] text-[var(--text-faint)]">
                {users.length} {users.length === 1 ? "user" : "users"} found
              </p>
            </div>
            <p>
              <span
                className="font-mono"
                style={{
                  fontSize: 15,
                  fontWeight: 750,
                  color: "var(--text-faint)",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  marginBottom: 5,
                }}
              >
                O&#40;
              </span>
              <span className="font-mono text-[10px] text-[var(--text-faint)]">
                {mode === "username" ? "USERNAME" : "INSTITUTE"}
              </span>
              <span
                className="font-mono"
                style={{
                  fontSize: 15,
                  fontWeight: 750,
                  color: "var(--text-faint)",
                  textTransform: "uppercase",
                  letterSpacing: "0.09em",
                  marginBottom: 5,
                }}
              >
                &#41;
              </span>
            </p>
          </div>
        )}

        {/* Loading */}
        {searching ? (
          <div className="mt-5 space-y-3 animate-[fadeIn_200ms_ease-out]">
            <CardSkeleton count={3} />
          </div>
        ) : users.length === 0 ? (
          /* Empty state */
          <div
            className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--panel)] px-6 py-14 text-center shadow-[var(--shadow-sm)] animate-[fadeIn_400ms_ease-out_both]"
            style={{ animationDelay: "120ms" }}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel-2)]">
              <svg
                className="h-5 w-5 text-[var(--text-faint)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </div>

            <p className="text-sm font-semibold text-[var(--text)]">
              No users found
            </p>

            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[var(--text-faint)]">
              Try searching with a different username or institute name.
            </p>
          </div>
        ) : (
          /* Results */
          <div className="grid gap-2.5">
            {users.map((user, index) => (
              <div
                key={user.email}
                className="animate-[fadeIn_350ms_ease-out_both]"
                style={{
                  animationDelay: `${140 + index * 45}ms`,
                }}
              >
                <UserRelactionCard user={user} myEmail={session?.user?.email} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
