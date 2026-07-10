"use client";

import { UserData, UserDetails, FriendsData } from "@/lib/profile/types";
import TopBar from "./TopBar";
import ProfileHeader from "./ProfileHeader";
import TerminalLine from "./TerminalLine";
import StatOverviewStrip from "./StatOverviewStrip";
import PlatformComparison from "./PlatformComparison";

interface UserProfileProps {
  data: UserData;
  details: UserDetails;
  friends: FriendsData;
  isOwnProfile: boolean;
  onAcceptFriend?: (id: string) => void;
  onDeclineFriend?: (id: string) => void;
}

export default function UserProfile({
  data,
  details,
  friends,
  isOwnProfile,
  onAcceptFriend,
  onDeclineFriend,
}: UserProfileProps) {
  return (
    <div className="wrap" style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px 100px' }}>
      <TopBar />
      <ProfileHeader
        details={details}
        userId={data.userId}
        friendsData={friends}
        isOwnProfile={isOwnProfile}
        onAcceptFriend={onAcceptFriend}
        onDeclineFriend={onDeclineFriend}
      />
      <TerminalLine userId={data.userId} />
      <StatOverviewStrip data={data} />
      <PlatformComparison data={data} />
    </div>
  );
}
