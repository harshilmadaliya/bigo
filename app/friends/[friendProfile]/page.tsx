// "use client";

// import { useState } from "react";
// import { FriendProfileTab } from "@/components/Friendprofiletab";
// import { ComparisonTab } from "@/components/Comparisontab";
// import { mockUserData, mockFriendData } from "@/components/MockData";
// import FriendProfilePage from "@/components/Friendprofilepage";

// type Tab = "profile" | "comparison";

// export default function FriendPage({ params }: { params: { friendId: string } }) {
//   const [activeTab, setActiveTab] = useState<Tab>("profile");

//   // In production, fetch based on params.friendId
//   const userData = mockUserData;
//   const friendData = mockFriendData;

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
//       <FriendProfilePage />
//     </div>
//   );
// }

import { getEmailByUserId } from "@/actions/getEmailFromUserId";
import FriendProfileLayout from "@/components/FriendProfileLayout";
import { authOpctions } from "@/lib/auth";
import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { getServerSession } from "next-auth";

type PageProps = {
  params: {
    friendProfile: string;
  };
};

async function getUserDetailsData(email: string) {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails`,
    {
      email: email,
    },
  );
  return res.data.data as UserDetails;
}

async function getUserData(userId: string) {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/fetchPlatformData`,
    {
      userId: userId,
    },
  );
  // console.log("plateform data :" + res.data.data)
  return res.data;
}

const page = async ({ params }: PageProps) => {
  const session = await getServerSession(authOpctions);

  if (session?.user?.email == null || "") {
    return <div>Pls Loginnn this is new</div>;
  }

  const { friendProfile } = await params;

  const userData = await getUserData(friendProfile);
  const { email: email, createdAt: createdAt } =
    await getEmailByUserId(friendProfile);

  const details = await getUserDetailsData(email);
  const userDetails = { ...details, createdAt } as UserDetails;

  return (
    <div>
      <div>
        <div>This is friend Profile : {friendProfile}</div>
        <div>
          <FriendProfileLayout
            friendProfile={friendProfile as string}
            friendPersonalDetails={userDetails as UserDetails}
            friendProfileData={userData}
          />
        </div>
      </div>
    </div>
  );
};

export default page;
