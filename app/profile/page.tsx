"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { PageSkeleton } from "@/components/LoadingSkeleton";

const Page = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <PageSkeleton />;
  }

  if (!session) {
    redirect("/login");
  }

  if (status === "authenticated") {
    redirect(`/profile/${(session.user as User).userId}`);
  }

  return null;
};

export default Page;
