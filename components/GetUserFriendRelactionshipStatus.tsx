"use client";

import React, { useEffect, useState, useTransition } from "react";
import {
  acceptRequest,
  rejectRequest,
  makeRequest,
  removeFriend,
  getFriendshipStatus,
} from "@/actions/friendService";
import {
  Check,
  Clock3,
  Loader2,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";

type FriendshipStatus =
  | "accepted"
  | "pending_sent"
  | "pending_received"
  | "none";

type PageProps = {
  currentUserEmail: string;
  friendEmail: string;
};

const GetUserFriendRelactionshipStatus = ({
  currentUserEmail,
  friendEmail,
}: PageProps) => {
  const [status, setStatus] = useState<FriendshipStatus>("none");
  const [loading, setLoading] = useState(true);

  const [isPending, startTransition] = useTransition();

  // =========================
  // FETCH STATUS
  // =========================
  const fetchStatus = async () => {
    try {
      setLoading(true);

      const res = await getFriendshipStatus(
        currentUserEmail,
        friendEmail
      );

      setStatus(res);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [currentUserEmail, friendEmail]);

  // =========================
  // SEND REQUEST function
  const handleSendRequest = () => {
    startTransition(async () => {
      try {
        await makeRequest(currentUserEmail, friendEmail);

        setStatus("pending_sent");
      } catch (error) {
        console.log(error);
      }
    });
  };

  // =========================
  // ACCEPT REQUEST function
  const handleAccept = () => {
    startTransition(async () => {
      try {
        await acceptRequest(currentUserEmail, friendEmail);

        setStatus("accepted");
      } catch (error) {
        console.log(error);
      }
    });
  };

  // =========================
  // REJECT REQUEST Function
  const handleReject = () => {
    startTransition(async () => {
      try {
        await rejectRequest(currentUserEmail, friendEmail);

        setStatus("none");
      } catch (error) {
        console.log(error);
      }
    });
  };

  // =========================
  // Remove Friend Function
  const handleRemoveFriend = () => {
  startTransition(async () => {
    try {
      await removeFriend(currentUserEmail, friendEmail);

      setStatus("none");
    } catch (error) {
      console.log(error);
    }
  });
};

  // =========================
  // LOADING
  if (loading) {
    return (
      <div className="h-11 w-40 rounded-xl bg-zinc-800 animate-pulse border border-zinc-700" />
    );
  }

  // =========================
  // FRIENDS And Remove Friend
  if (status === "accepted") {
  return (
    <div className="flex items-center gap-3">
      <button
        disabled
        className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-medium text-emerald-400"
      >
        <UserCheck size={18} />
        Friends
      </button>

      <button
        onClick={handleRemoveFriend}
        disabled={isPending}
        className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-medium text-red-400 transition-all hover:bg-red-500/20 disabled:opacity-70"
      >
        {isPending ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <X size={18} />
        )}
        Remove
      </button>
    </div>
  );
}

  // =========================
  // REQUEST SENT
  if (status === "pending_sent") {
    return (
      <button
        disabled
        className="flex items-center gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-5 py-2.5 text-sm font-medium text-yellow-400 backdrop-blur-sm"
      >
        <Clock3 size={18} />
        Requested
      </button>
    );
  }

  // =========================
  // REQUEST RECEIVED
  if (status === "pending_received") {
    return (
      <div className="flex items-center gap-3">
        <button
          onClick={handleAccept}
          disabled={isPending}
          className="group flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:scale-[1.03] hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Check size={18} />
          )}

          Accept
        </button>

        <button
          onClick={handleReject}
          disabled={isPending}
          className="group flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 transition-all duration-200 hover:scale-[1.03] hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <X size={18} />
          )}

          Reject
        </button>
      </div>
    );
  }

  // =========================
  // ADD REQUEST
  return (
    <button
      onClick={handleSendRequest}
      disabled={isPending}
      className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-[1.03] hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-70"
    >
      <span className="relative z-10 flex items-center gap-2">
        {isPending ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <UserPlus size={18} />
            Add Request
          </>
        )}
      </span>

      <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </button>
  );
};

export default GetUserFriendRelactionshipStatus;