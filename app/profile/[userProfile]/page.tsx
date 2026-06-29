import { getEmailByUserId } from "@/actions/getEmailFromUserId";
import { getAllFriends, getPendingRequests } from "@/actions/friendService";
import UserProfile from "@/components/UserProfile";
import { authOpctions } from "@/lib/auth";
import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { getServerSession } from "next-auth";
import React from "react";

interface PageProps {
  params: Promise<{
    userProfile: string;
  }>;
}

async function getUserDetailsData(email : string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails` , {
    email : email
  })
  return res.data.data as UserDetails
}

async function getUserData(userId: string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/fetchPlatformData`, {
    userId: userId,
  });
  return res.data;
}

const page = async ({ params }: PageProps) => {
  const session = await getServerSession(authOpctions);
  const currentUserEmail = session?.user?.email as string;

  const { userProfile } = await params;
  
  const {email : email , createdAt :  createdAt} = await getEmailByUserId(userProfile)

  if (!email) {
    return <div>Not user Found</div>
  }

  const isOwnProfile = currentUserEmail === email;

  const [userData, friends, details] = await Promise.all([
    getUserData(userProfile) as Promise<UserDataType>,
    getAllFriends(email),
    getUserDetailsData(email),
  ]);

  const pendingRequests = isOwnProfile ? await getPendingRequests(email) : [];
  const userDetails = {...details , createdAt};

  return (
    <div>
      <div>
        <UserProfile
          userProfile={userProfile as string}
          userDetails={userDetails as UserDetails}
          userData={userData}
          friends={friends}
          pendingRequests={pendingRequests}
          isOwnProfile={isOwnProfile}
        />
      </div>
    </div>
  );
};

export default page;
