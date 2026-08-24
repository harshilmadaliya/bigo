"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { UserDetails } from "@/types/UserDetailsType";
import { UserDataType } from "@/types/UserDataType";
import axios from "axios";
// import TryTwo from "./Try-Two";
import { ProfileSkeleton } from "./LoadingSkeleton";

type ComponentProps = {
  friendProfile: string;
  friendPersonalDetails: UserDetails;
  friendProfileData: UserDataType;
};

async function getUserDetailsData(email: string) {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails`,
    { email }
  );
  return res.data.data as UserDetails;
}

const FriendProfileLayout = ({
  friendProfile,
  friendPersonalDetails,
  friendProfileData,
}: ComponentProps) => {
  const { data: session, status } = useSession();
  const [currentUserData, setCurrentUserData] = useState({} as UserDataType);
  const [currentUserDetails, setCurrentUserDetails] = useState({} as UserDetails);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user) return;
    const getUserData = async () => {
      try {
        setLoading(true);
        const res = await axios.post(`/api/plateform/fetchPlatformData`, {
          userId: (session?.user as User).userId,
        });
        const userData = await res.data;
        const details = await getUserDetailsData(session.user?.email as string);
        setCurrentUserData(userData);
        setCurrentUserDetails(details);
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoading(false);
      }
    };
    getUserData();
  }, [status]);

  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <div>
      {/* <TryTwo
        friendProfileId={friendProfile}
        friendData={friendProfileData}
        friendDetails={friendPersonalDetails as UserDetails}
        userData={currentUserData}
        userDetails={currentUserDetails}
      /> */}
    </div>
  );
};

export default FriendProfileLayout;
