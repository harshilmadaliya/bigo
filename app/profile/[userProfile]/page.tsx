// 'use client'
import UserProfile from "@/components/UserProfile";
import { UserDataType } from "@/types/UserDataType";
import axios from "axios";
import React from "react";

interface PageProps {
  params: {
    userProfile: string;
  };
}

async function getUserData(userId: string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/fetchPlatformData`, {
    userId: userId,
  });

  return res.data;
}

const page = async ({ params }: PageProps) => {
  // Access slug(userProfile as same as file name)
  const { userProfile } = await params;
  const userData = await getUserData(userProfile) as UserDataType;
  // console.log(data)

  return (
    <div>
      <div>
        <UserProfile userProfile={userProfile as string} data={userData} />
      </div>
    </div>
  );
};

export default page;
