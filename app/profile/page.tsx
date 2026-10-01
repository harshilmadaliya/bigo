"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import BigOLoader from "@/components/BigOLoader";

const Page = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <BigOLoader />;
  }

  if (!session) {
    redirect("/login");
  }

  if (status === "authenticated") {
    redirect(`/profile/${(session.user as User).userId}`);
  }

  return <BigOLoader />;;
};

export default Page;
