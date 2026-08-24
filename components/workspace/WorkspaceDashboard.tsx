"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  getOrCreateRoom,
  getRoomMembers,
  addFriendToRoom,
  removeFriendFromRoom,
  getEligibleFriends,
} from "@/actions/workspaceService";
import {
  WorkspaceMemberInfo,
  WorkspacePlatformData,
  EligibleFriend,
} from "@/types/WorkspaceTypes";
import WorkspaceComparison from "./WorkspaceComparison";
import { USER_COLORS } from "./comparison/constants";
import { assignFriendColors } from "./comparison/utils";
import CooldownButton from "@/components/CooldownButton";
import { triggerBatchRefresh, getLatestLastRefresh } from "@/actions/refresh";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import Image from "next/image";

const WORKSPACE_REFRESH_KEY = "workspaceRefreshTimestamp";

export default function WorkspaceDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const email = session?.user?.email;
  const userId = (session?.user as { userId?: string })?.userId || "";

  const [loading, setLoading] = useState(true);
  const [ownerData, setOwnerData] = useState<WorkspacePlatformData | null>(null);
  const [members, setMembers] = useState<
    (WorkspaceMemberInfo & { data: WorkspacePlatformData | null })[]
  >([]);
  const [eligibleFriends, setEligibleFriends] = useState<EligibleFriend[]>([]);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [adding, setAdding] = useState(false);
  const [lodingButtonEmail, setLodingButtonEmail] = useState("");
  const [latestRefresh, setLatestRefresh] = useState<Date | null>(null);

  const fetchData = useCallback(
    async (silent = false) => {
      if (!email || !userId) return;
      if (!silent) setLoading(true);
      try {
        const room = await getOrCreateRoom(email);

        const rawMembers = await getRoomMembers(room.id);
        const memberUserIds = rawMembers.map((m) => m.userId);

        const allUserIds = [userId, ...memberUserIds];

        const platRes = await axios.post(
          "/api/workspace/getWorkspaceData",
          { userIds: allUserIds }
        );
        const platData = platRes.data.data as Record<
          string,
          WorkspacePlatformData
        >;

        setOwnerData(platData[userId] || null);

        setMembers(
          rawMembers.map((m) => ({
            ...m,
            data: platData[m.userId] || null,
          }))
        );

        const eligible = (await getEligibleFriends(email)).filter((friendEmail : any)  => friendEmail && friendEmail !== email) as EligibleFriend[];
        setEligibleFriends(eligible);

        const latest = await getLatestLastRefresh(
          [email, ...rawMembers.map((m) => m.email)].filter(Boolean)
        );
        setLatestRefresh(latest);
      } catch (err) {
        console.error("Failed to load workspace:", err);
      } finally {
        setLoading(false);
      }
    },
    [email, userId]
  );

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated" && email && userId) {
      fetchData();
    }
  }, [status, email, userId, router, fetchData]);

  const handleAddFriend = async (friendEmail: string) => {
    if (!email) return;
    setAdding(true);
    setLodingButtonEmail(friendEmail);
    try {
      await addFriendToRoom(email, friendEmail);
      await fetchData();
      setShowAddPanel(false);
    } catch {
      console.error("Failed to add friend");
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveFriend = async (friendEmail: string) => {
    if (!email) return;
    try {
      await removeFriendFromRoom(email, friendEmail);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshAll = async () => {
    if (!email) return;
    await triggerBatchRefresh(
      [email, ...members.map((m) => m.email)].filter(Boolean)
    );
    await fetchData(true);
  };

  if (status === "loading" || loading) {
    return <PageSkeleton />;
  }

  const isFull = members.length >= 4;
  const friendColorMap = assignFriendColors(members.map((m) => m.userId));
  const ownerColor = USER_COLORS[0];

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Workspace</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Your private comparison dashboard — compete with up to 4 friends
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {members.length}/4 friends
            </span>
            <CooldownButton
              cooldownTime={Number(process.env.NEXT_PUBLIC_COOLDOWN_TIME) || 30000}
              lastRefresh={latestRefresh}
              onClick={handleRefreshAll}
            >
              ⟳ Refresh
            </CooldownButton>
            {!isFull && (
              <button
                onClick={() => setShowAddPanel(!showAddPanel)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 cursor-pointer"
              >
                + Add Friend
              </button>
            )}
          </div>
        </div>

        {showAddPanel && (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Select a friend to add
            </p>
            {eligibleFriends.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No eligible friends. Add friends from the Friends page first.
              </p>
            ) : (
              <div className="grid gap-2">
                {eligibleFriends.map((f , index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {f.name?.charAt(0) || "U"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                          {f.name || "Unknown"}
                        </p>
                        <p className="text-xs text-zinc-400">@{f.userId}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddFriend(f.email)}
                      disabled={adding}
                      className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:opacity-90 transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {(adding && f.email == lodingButtonEmail) ? "Adding..." : "Add"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 px-4 py-3  rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm pr-12" style={{ borderColor: ownerColor }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                <Image src={`${session?.user?.image}`} alt="f" width={400} height={400} className="rounded-full"></Image>
              </div>
            <div>
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {session?.user?.name || "Yu"}
              </p>
              <p className="text-[11px] text-zinc-400">@{userId} (You)</p>
            </div>
          </div>

          {members.map((m) => (
            <div
              key={m.email}
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm"
              style={{ borderColor: friendColorMap[m.userId] }}
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                <Image src={`${m.image}`} alt="f" width={400} height={400} className="rounded-full"></Image>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {m.name || "Unknown"}
                </p>
                <p className="text-[11px] text-zinc-400">@{m.userId}</p>
              </div>
              <button
                onClick={() => handleRemoveFriend(m.email)}
                className="ml-1 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all cursor-pointer"
                title="Remove from workspace"
              >
                <svg
                  className="w-4 h-4 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {members.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              No friends in your workspace yet
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
              Add up to 4 friends to compare your DSA progress side by side.
            </p>
            {!isFull && (
              <button
                onClick={() => setShowAddPanel(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 cursor-pointer"
              >
                + Add Your First Friend
              </button>
            )}
          </div>
        ) : (
          <WorkspaceComparison
            ownerUserId={userId}
            ownerData={ownerData}
            members={members}
          />
        )}
      </div>
    </div>
  );
}
