"use client";

import { UserData, UserDetails, FriendsData } from "@/lib/profile/types";
import TopBar from "./TopBar";
import ProfileHeader from "./ProfileHeader";
import TerminalLine from "./TerminalLine";
import StatOverviewStrip from "./StatOverviewStrip";
import MomentumSection from "./MomentumSection";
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
    <div className="mx-auto max-w-[1120px] px-6 pb-[100px] pt-10 max-md:px-4">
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
      <MomentumSection data={data} />
      <PlatformComparison data={data} />
    </div>
  );
}
