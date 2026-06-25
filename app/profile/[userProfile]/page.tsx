// 'use client'
import { getEmailByUserId } from "@/actions/getEmailFromUserId";
import UserProfile from "@/components/UserProfile";
import { authOpctions } from "@/lib/auth";
import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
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
  // console.log("plateform data :" + res.data.data)
  return res.data;
}

const page = async ({ params }: PageProps) => {
  //User is Log in or not (This can see the user)
  // const session = await getServerSession(authOpctions);
  
  //   if (session?.user?.email == null || "") {
  //     return <div>Pls Loginnn this is new</div>;
  //   }
  // Access slug(userProfile as same as file name)
  const { userProfile } = await params;
  
  const {email : email , createdAt :  createdAt} = await getEmailByUserId(userProfile)

  if (!email) {
    return <div>Not user Found</div>
  }
  const userData = await getUserData(userProfile) as UserDataType;
  
  
  const details = (await getUserDetailsData(email))
  const userDetails = {...details , createdAt};
  // console.log(userProfile)
  // console.log(userData.userData)
  // console.log(userDetails)

  return (
    <div>
      <div>
        <UserProfile userProfile={userProfile as string} userDetails={userDetails as UserDetails} userData={userData} />
      </div>
    </div>
  );
};

export default page;
