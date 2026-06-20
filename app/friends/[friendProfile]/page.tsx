import { getEmailByUserId } from "@/actions/getEmailFromUserId";
import FriendProfileLayout from "@/components/FriendProfileLayout";
import { authOpctions } from "@/lib/auth";
import { UserDataType } from "@/types/UserDataType";
import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{
    friendProfile: string;
  }>;
};

async function getUserDetailsData(email: string) {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails`,
    { email }
  );
  return res.data.data as UserDetails;
}

async function getUserData(userId: string) {
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/fetchPlatformData`,
    { userId }
  );
  return res.data;
}

const Page = async ({ params }: PageProps) => {
  const session = await getServerSession(authOpctions);

  const { friendProfile } = await params;

  const { email, createdAt } = await getEmailByUserId(friendProfile);
  if(!session){
    return redirect('/login');
  }
  if(!email){
    return <div>Not user found</div>
  }
  
  const userData = await getUserData(friendProfile);

  const details = await getUserDetailsData(email);
  const userDetails = { ...details, createdAt } as UserDetails;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-6">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Friend Profile
          </p>
          <h1 className="text-2xl font-bold">@{friendProfile}</h1>
        </div>
        <FriendProfileLayout
          friendProfile={friendProfile}
          friendPersonalDetails={userDetails}
          friendProfileData={userData}
        />
      </div>
    </div>
  );
};

export default Page;
