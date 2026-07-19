"use client";

import { UserData, UserDetails, FriendsData } from "@/lib/profile/types";
import { acceptRequest, rejectRequest, removeFriend } from "@/actions/friendService";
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
  currentUserEmail: string;
}

export default function UserProfile({
  data,
  details,
  friends,
  isOwnProfile,
  currentUserEmail,
}: UserProfileProps) {
  const handleAccept = (fromEmail: string) => acceptRequest(currentUserEmail, fromEmail);
  const handleDecline = (fromEmail: string) => rejectRequest(currentUserEmail, fromEmail);
  const handleRemove = (friendEmail: string) => removeFriend(currentUserEmail, friendEmail);

  return (
    <div className="mx-auto max-w-[1120px] px-6 pb-[100px] pt-10 max-md:px-4">
      <TopBar />
      <ProfileHeader
        details={details}
        userId={data.userId}
        friendsData={friends}
        isOwnProfile={isOwnProfile}
        onAcceptFriend={handleAccept}
        onDeclineFriend={handleDecline}
        onRemoveFriend={handleRemove}
      />
      <TerminalLine userId={data.userId} />
      <StatOverviewStrip data={data} />
      <MomentumSection data={data} />
      <PlatformComparison data={data}  leetcodeProfile={details.leetcodeProfile || ""} codeforcesProfile={details.codeforcesProfile || ""} />
    </div>
  );
}
