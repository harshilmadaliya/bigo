"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import UserIdModal from "@/components/UserIdModal";

export default function UserIdGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status, update } = useSession();

  const pathname = usePathname();
  const router = useRouter();

  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setShowModal(false);
      return;
    }

    const user = session?.user as User | undefined;

    if (!user?.userId) {
      setShowModal(true);
    } else {
      setShowModal(false);
      //router.replace("/profile");
    }
  }, [status, session]);

  const handleUserIdSelected = async () => {
    /*
     * Your /api/login/setUserId endpoint already updates
     * the database.
     *
     * We now need to refresh the NextAuth session so that
     * session.user.userId becomes available immediately.
     */

    await update();

    setShowModal(false);

    // After selecting the ID, send the user to profile/edit
    router.replace("/profile/edit"); // This is first time.
  };

  return (
    <>
      {children}

      {showModal && status === "authenticated" && (
        <UserIdModal
          onClose={() => {}}
          onSuccess={handleUserIdSelected}
          email={session?.user?.email}
          name={session?.user?.name}
          image={session?.user?.image}
        />
      )}
    </>
  );
}