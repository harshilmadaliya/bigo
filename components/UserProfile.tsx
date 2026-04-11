"use client";
import { UserDataType } from "@/types/UserDataType";
import { useSession } from "next-auth/react";
import React from "react";

type UserProfilePara = {
  userProfile : string;
  data : UserDataType
}
const UserProfile = ( {userProfile, data} : UserProfilePara) => {
  const { data: session, status } = useSession();
  const userData = data.userData;
  if (status == "loading") {
    return <div>loding....</div>;
  }
  // console.log(userData)

  return (
    <>
      <div>UserProfile : {userProfile}</div>
      <div>{(session?.user as User)?.userId}</div>
      <div>{userData.leetcode.streakStats.maxStreak}</div>
    </>
  );
};

export default UserProfile;
