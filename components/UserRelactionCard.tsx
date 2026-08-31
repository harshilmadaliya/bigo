"use client";
import { acceptRequest, makeRequest } from "@/actions/friendService";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

const UserRelactionCard = ({ user, myEmail }: any) => {
  const [sending, setSending] = useState(false);

  const sendRequest = async (fromEmail: string, toEmail: string) => {
    setSending(true);
    try {
      await makeRequest(fromEmail, toEmail);
      user.status = "pending_sent";
    } finally {
      setSending(false);
    }
  };

  const acceptFriendRequest = async (currentUserEmail: string, requestSenderEmail: string) => {
    try {
      await acceptRequest(currentUserEmail, requestSenderEmail);
      user.status = "accepted";
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="group rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-4 hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50 hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
            <Image src={`${user.image}`} alt="" width={200} height={200} className="rounded-full" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{user.name}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">@{user.userId}</p>
            {user.college && (
              <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">{user.college}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* VIEW Button Disable */}
          {/* {myEmail ? (
            <Link
              href={`/friends/${user.userId}`}
              className="text-xs px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
            >
              View
            </Link>
          ) : (
            <Link
              href={`/profile/${user.userId}`}
              className="text-xs px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
            >
              View
            </Link>
          )} */}
          <Link
              href={`/profile/${user.userId}`}
              className="text-xs px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
            >
              View
            </Link>

          {myEmail && (
            <>
              {user.status === "none" && (
                <button
                  onClick={() => sendRequest(myEmail, user.email)}
                  disabled={sending}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50 cursor-pointer"
                >
                  {sending ? (
                    <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    "Add"
                  )}
                </button>
              )}

              {user.status === "pending_sent" && (
                <button
                  disabled
                  className="text-xs px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 cursor-not-allowed"
                >
                  Requested
                </button>
              )}

              {user.status === "pending_received" && (
                <button
                  onClick={() => acceptFriendRequest(myEmail, user.email)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-medium hover:bg-emerald-600 transition-all duration-200 cursor-pointer"
                >
                  Accept
                </button>
              )}

              {user.status === "accepted" && (
                <button
                  disabled
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 cursor-not-allowed"
                >
                  Friends
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserRelactionCard;
