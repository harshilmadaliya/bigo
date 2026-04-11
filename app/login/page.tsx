"use client";
import UserIdModal from "@/components/UserIdModal";
import axios from "axios";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";

const page = () => {
const { data: session, status } = useSession();
const [showModal, setShowModal] = useState(false);


useEffect(() => {
    if (status === "authenticated") {
      if (!(session?.user as User).userId) {
        setShowModal(true);
      }
    }
  }, [status, session]);

  
  return (
    <div>
      <button onClick={() => signIn('google')}>Login</button>
      {showModal && (
        <UserIdModal
          onClose={() => setShowModal(false)}
          email={session?.user?.email}
          name={session?.user?.name}
          image={session?.user?.image}
        />
      )}

    </div>
  );
};

export default page;
