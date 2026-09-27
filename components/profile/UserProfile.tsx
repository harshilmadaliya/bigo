"use client";

import { useCallback, useState } from "react";
import { UserData, UserDetails, FriendsData, FriendSummary, FriendRequest, SentFriendRequest } from "@/lib/profile/types";
import type { Platform } from "@/lib/profile/platforms";
import { useConnectPlatform } from "@/lib/profile/useConnectPlatform";
import { acceptRequest, rejectRequest, removeFriend, cancelRequest, getAllFriends, getPendingRequests, getSentRequests } from "@/actions/friendService";
import TopBar from "./TopBar";
import ProfileHeader from "./ProfileHeader";
import TerminalLine from "./TerminalLine";
import StatOverviewStrip from "./StatOverviewStrip";
import MomentumSection from "./MomentumSection";
import PlatformComparison from "./PlatformComparison";
import RefreshButton from "./RefreshButton";
import ProfileDataSkeleton from "./ProfileDataSkeleton";

interface UserProfileProps {
  data: UserData;
  details: UserDetails;
  friends: FriendsData;
  isOwnProfile: boolean;
  currentUserEmail: string;
  lastRefresh?: Date | null;
}

function transformFriends(friends: { email: string | null; name: string | null; userId: string | null; image: string | null }[]): FriendSummary[] {
  return friends
    .filter((f) => f.userId)
    .map((f) => ({
      id: f.userId!,
      name: f.name ?? 'Unknown',
      avatarUrl: f.image ?? undefined,
      email: f.email ?? undefined,
      status: 'online' as const,
    }));
}

function transformRequests(requests: { id: number; fromEmail: string | null; name: string | null; userId: string | null; image: string | null }[]): FriendRequest[] {
  return requests
    .filter((r) => r.userId)
    .map((r) => ({
      id: String(r.id),
      name: r.name ?? 'Unknown',
      avatarUrl: r.image ?? undefined,
      fromEmail: r.fromEmail ?? undefined,
      userId: r.userId ?? undefined,
    }));
}

function transformSentRequests(requests: { id: number; toEmail: string | null; name: string | null; userId: string | null; image: string | null }[]): SentFriendRequest[] {
  return requests
    .filter((r) => r.userId)
    .map((r) => ({
      id: String(r.id),
      name: r.name ?? 'Unknown',
      avatarUrl: r.image ?? undefined,
      toEmail: r.toEmail ?? undefined,
      userId: r.userId ?? undefined,
    }));
}

export default function UserProfile({
  data,
  details,
  friends,
  isOwnProfile,
  currentUserEmail,
  lastRefresh = null,
}: UserProfileProps) {
  const [userData, setUserData] = useState(data);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState(lastRefresh);

  // Handles live in state rather than being read straight off `details` so an
  // inline connect can update them. RefreshButton re-reads these to drive
  // batch refresh, so leaving them frozen would break the ⟳ button after a
  // connect made from the profile itself.
  const [handles, setHandles] = useState<Record<Platform, string>>({
    leetcode: details.leetcodeProfile || "",
    codeforces: details.codeforcesProfile || "",
  });

  const handlePlatformChange = useCallback(
    (platform: Platform, handle: string) =>
      setHandles((prev) => ({ ...prev, [platform]: handle })),
    [],
  );

  const markSynced = useCallback(() => setLastRefreshTime(new Date()), []);

  const connectPlatform = useConnectPlatform({
    initialHandles: handles,
    currentUserEmail,
    userId: userData.userId,
    onDataChange: setUserData,
    onHandleChange: handlePlatformChange,
    onSynced: markSynced,
  });

  const handleAccept = (fromEmail: string) => acceptRequest(currentUserEmail, fromEmail);
  const handleDecline = (fromEmail: string) => rejectRequest(currentUserEmail, fromEmail);
  const handleRemove = (friendEmail: string) => removeFriend(currentUserEmail, friendEmail);
  const handleCancelRequest = (toEmail: string) => cancelRequest(currentUserEmail, toEmail);

  const handleRefreshFriends = async (): Promise<FriendsData> => {
    const [freshFriends, freshPending, freshSent] = await Promise.all([
      getAllFriends(currentUserEmail),
      getPendingRequests(currentUserEmail),
      getSentRequests(currentUserEmail),
    ]);
    return {
      friends: transformFriends(freshFriends),
      pendingRequests: transformRequests(freshPending),
      sentRequests: transformSentRequests(freshSent),
    };
  };

  return (
    <div className="mx-auto max-w-[1120px] px-6 pb-[100px] pt-10 max-md:px-4">
      {/* <StatOverviewStrip data={userData} /> */}
      <ProfileHeader
        details={details}
        userId={userData.userId}
        friendsData={friends}
        isOwnProfile={isOwnProfile}
        onAcceptFriend={handleAccept}
        onDeclineFriend={handleDecline}
        onRemoveFriend={handleRemove}
        onCancelFriendRequest={handleCancelRequest}
        onRefreshFriends={handleRefreshFriends}
        refreshButton={
          <RefreshButton
            leetcodeProfile={handles.leetcode}
            codeforcesProfile={handles.codeforces}
            currentUserEmail={currentUserEmail}
            userId={userData.userId}
            lastRefresh={lastRefreshTime}
            onRefreshComplete={(d) => setUserData(d)}
            onLastRefreshUpdate={(date) => setLastRefreshTime(date)}
            onRefreshStart={() => setIsRefreshing(true)}
            onRefreshEnd={() => setIsRefreshing(false)}
          />
        }
      />
      <TerminalLine />
      {isRefreshing ? (
        <ProfileDataSkeleton />
      ) : (
        <>
          {/* <StatOverviewStrip data={userData} /> */}
          <MomentumSection data={userData} lastRefresh={lastRefreshTime} />
          <PlatformComparison
            data={userData}
            leetcodeProfile={handles.leetcode}
            codeforcesProfile={handles.codeforces}
            isOwnProfile={isOwnProfile}
            connect={connectPlatform}
          />
        </>
      )}
    </div>
  );
}
