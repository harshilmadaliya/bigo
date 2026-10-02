import { getEmailByUserId } from "@/actions/getEmailFromUserId";
import { getAllFriends, getPendingRequests, getSentRequests } from "@/actions/friendService";
import { getLastRefresh } from "@/actions/refresh";
import { authOpctions } from "@/lib/auth";
import { UserDataType } from "@/types/UserDataType";
import { UserDetails as OldUserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { getServerSession } from "next-auth";
import { UserData, UserDetails, FriendsData, FriendSummary, FriendRequest, SentFriendRequest } from "@/lib/profile/types";
import UserProfile from "@/components/profile/UserProfile";
import { Metadata } from "next";

type Props = {
  params: { id: string };
};

interface PageProps {
  params: Promise<{
    userProfile: string;
  }>;
}

// 👇 This controls the browser tab title
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { userProfile } = await params;

  return {
    title: `O( ${userProfile} )`,
  };
}

async function getUserDetailsData(email: string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/getUserDetails`, {
    email: email,
  });
  return res.data.data as OldUserDetails;
}

async function getUserData(userId: string) {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/fetchPlatformData`, {
    userId: userId,
  });
  return res.data as UserDataType;
}

function transformFriends(friends: { email: string | null; name: string | null; userId: string | null; image: string | null }[]): FriendSummary[] {
  return friends
    .filter((f) => f.userId)
    .map((f) => ({
      id: f.userId!,
      name: f.name ?? 'Unknown',
      avatarUrl: f.image ?? undefined,
      email: f.email ?? undefined,
      status: 'online' as const,
    }));
}

function transformRequests(requests: { id: number; fromEmail: string | null; name: string | null; userId: string | null; image: string | null }[]): FriendRequest[] {
  return requests
    .filter((r) => r.userId)
    .map((r) => ({
      id: String(r.id),
      name: r.name ?? 'Unknown',
      avatarUrl: r.image ?? undefined,
      fromEmail: r.fromEmail ?? undefined,
      userId: r.userId ?? undefined,
    }));
}

function transformSentRequests(
  requests: {
    id: number;
    toEmail: string | null;
    name: string | null;
    userId: string | null;
    image: string | null;
  }[]
): SentFriendRequest[] {
  return requests
    .filter((r): r is typeof r & { userId: string } => !!r.userId)
    .map((r) => ({
      id: String(r.id),
      name: r.name ?? "Unknown",
      avatarUrl: r.image ?? undefined,
      toEmail: r.toEmail ?? undefined,
      userId: r.userId,
    }));
}

const page = async ({ params }: PageProps) => {
  const session = await getServerSession(authOpctions);
  const currentUserEmail = session?.user?.email as string;

  const { userProfile } = await params;

  const { email: email, createdAt: createdAt } = await getEmailByUserId(userProfile);

  //  return {
  //   title: `${userProfile}` // This will become the tab name
  // };

  if (!email) {
    return <div>Not user Found</div>;
  }

  const isOwnProfile = currentUserEmail === email;

  const [userDataResp, friends, details, lastRefresh] = await Promise.all([
    getUserData(userProfile),
    getAllFriends(email),
    getUserDetailsData(email),
    getLastRefresh(email),
  ]);

  const [pendingRequests, sentRequests] = isOwnProfile
    ? await Promise.all([getPendingRequests(email), getSentRequests(email)])
    : [[], []];

  const userData: UserData = {
    userId: userProfile,
    leetcode: userDataResp.userData.leetcode,
    codeforces: userDataResp.userData.codeforces,
  };

  const userDetails: UserDetails = {
    ...details,
    createdAt: createdAt?.toISOString?.() ?? String(createdAt ?? ''),
  };

  const friendsData: FriendsData = {
    friends: transformFriends(friends),
    pendingRequests: transformRequests(pendingRequests),
    sentRequests: transformSentRequests(sentRequests),
  };

  return (
    <UserProfile
      data={userData}
      details={userDetails}
      friends={friendsData}
      isOwnProfile={isOwnProfile}
      currentUserEmail={currentUserEmail}
      lastRefresh={lastRefresh}
    />
  );
};

export default page;
