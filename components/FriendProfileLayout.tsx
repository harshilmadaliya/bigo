"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { UserDetails } from "@/types/UserDetailsType";
import { UserDataType } from "@/types/UserDataType";
import axios from "axios";
import Try from "./Try";
import TryTwo from "./Try-Two";

type ComponentProps = {
  friendProfile: string;
  friendPersonalDetails: UserDetails;
  friendProfileData: UserDataType;
};

async function getUserDetailsData(email : string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails` , {
    email : email
  })
  return res.data.data as UserDetails
}

const FriendProfileLayout = ({
  friendProfile,
  friendPersonalDetails,
  friendProfileData,
}: ComponentProps) => {
  const [activeTab, setActiveTab] = useState<"profile" | "comparison">(
    "profile",
  );
  const { data: session, status } = useSession();
  const [currentUserData, setCurrentUserData] = useState({} as UserDataType);
  const [currentUserDetails , setCurrentUserDetails] = useState({} as UserDetails)
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user) return;
    const getUserData = async () => {
      try {
        setLoading(true);
        const res = await axios.post(`/api/plateform/fetchPlatformData`, {
          userId: (session?.user as User).userId,
        });
        // console.log("plateform data :" + res.data.data)

        const userData = await res.data;
        // const {email : email , createdAt :  createdAt} = await getEmailByUserId(friendProfile)
        const details = (await getUserDetailsData(session.user?.email as string))
        const userDetails = {...details};
        console.log("Fetching fromm : " + userData);
        setCurrentUserData(userData);
        setCurrentUserDetails(userDetails)
        //   return  res.data;
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoading(false);
      }
    };
    getUserData();
  }, [status]);

  if (loading) {
    return <div>Lodinggg..</div>;
  }
   
//   console.log(
//     "User Data : " +
//       currentUserData?.userData?.codeforces?.streakStats?.maxStreak,
//   );

  return (
    <div>
      <div>
          {/* <FriendProfilePage friendProfileId={friendProfile} friendData={friendProfileData} friendDetails={friendPersonalDetails as UserDetails} userData={currentUserData} userDetails={currentUserDetails} /> */}
        </div>
        <div>
          {/* <Try friendProfileId={friendProfile} friendData={friendProfileData} friendDetails={friendPersonalDetails as UserDetails} userData={currentUserData} userDetails={currentUserDetails} /> */}
          <TryTwo friendProfileId={friendProfile} friendData={friendProfileData} friendDetails={friendPersonalDetails as UserDetails} userData={currentUserData} userDetails={currentUserDetails} />
        </div>
    </div>
  );
};

export default FriendProfileLayout;


{/* <div className="p-6"> */}
        {/* Tabs */}
        {/* <div className="flex gap-4 border-b mb-6">
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-2 ${
              activeTab === "profile"
                ? "border-b-2 border-blue-500 text-blue-500"
                : "text-gray-500"
            }`}
          >
            Friend Profile
          </button>

          <button
            onClick={() => setActiveTab("comparison")}
            className={`pb-2 ${
              activeTab === "comparison"
                ? "border-b-2 border-blue-500 text-blue-500"
                : "text-gray-500"
            }`}
          >
            Comparison
          </button>
        </div> */}

        {/* Content */}
        {/* {activeTab === "profile" ? (
          <FriendProfile
            friendProfile={friendProfile as string}
            friendPersonalDetails={friendPersonalDetails as UserDetails}
            friendProfileData={friendProfileData as UserDataType}
          />
        ) : (
          <ComparisonWithFriend />
        )}
      </div> */}