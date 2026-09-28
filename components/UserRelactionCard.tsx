"use client";

import { acceptRequest, makeRequest } from "@/actions/friendService";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

const UserRelactionCard = ({ user, myEmail }: any) => {
  const [sending, setSending] = useState(false);
  const [accepting, setAccepting] = useState(false);

  const sendRequest = async (fromEmail: string, toEmail: string) => {
    setSending(true);

    try {
      await makeRequest(fromEmail, toEmail);
      user.status = "pending_sent";
    } catch (error) {
      console.error("Failed to send friend request:", error);
    } finally {
      setSending(false);
    }
  };

  const acceptFriendRequest = async (
    currentUserEmail: string,
    requestSenderEmail: string
  ) => {
    setAccepting(true);

    try {
      await acceptRequest(currentUserEmail, requestSenderEmail);
      user.status = "accepted";
    } catch (error) {
      console.error("Failed to accept friend request:", error);
    } finally {
      setAccepting(false);
    }
  };

  const isConnected = user.status === "accepted";
  const isRequested = user.status === "pending_sent";
  const isReceived = user.status === "pending_received";

  return (
    <div
      className="
        group rounded-2xl
        border border-[var(--border)]
        bg-[var(--panel)]
        p-3.5
        shadow-[var(--shadow-sm)]
        transition-all duration-200 ease-out
        hover:-translate-y-0.5
        hover:border-[var(--text-faint)]
        hover:bg-[var(--panel)]
        hover:shadow-[var(--shadow-md)]
      "
    >
      <div className="flex items-center justify-between gap-3">

        {/* User */}
        <div className="flex min-w-0 items-center gap-3">

          {/* Avatar */}
          <div className="relative h-11 w-11 shrink-0">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                overflow-hidden rounded-xl
                border border-[var(--border)]
                bg-[var(--panel-2)]
                text-sm font-bold text-[var(--text)]
                shadow-[var(--shadow-sm)]
                transition-all duration-200
                group-hover:border-[var(--text-faint)]
              "
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User"}
                  width={44}
                  height={44}
                  className="h-full w-full object-cover"
                />
              ) : (
                (user.name || "U").charAt(0).toUpperCase()
              )}
            </div>

            {/* Connection indicator */}
            {isConnected && (
              <span
                className="
                  absolute -bottom-1 -right-1
                  flex h-4 w-4 items-center justify-center
                  rounded-full
                  border-2 border-[var(--panel)]
                  bg-[var(--success)]
                "
              >
                <svg
                  className="h-2 w-2 text-[var(--success-hover-text)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </span>
            )}
          </div>

          {/* Details */}
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-sm font-semibold text-[var(--text)]">
                {user.name || "Unnamed User"}
              </p>

              {isConnected && (
                <span className="hidden shrink-0 rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[9px] font-semibold text-[var(--success)] sm:inline-flex">
                  FRIEND
                </span>
              )}
            </div>

            <p className="mt-0.5 truncate  text-xs text-[var(--text-faint)]">
              @<span className="font-mono my-auto">
                {user.userId}
                </span>
            </p>

            {user.college && (
              <div className="mt-1 flex min-w-0 items-center gap-1.5">
                <svg
                  className="h-3 w-3 shrink-0 text-[var(--text-faint)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V7l7-4 7 4v14" />
                  <path d="M9 21v-4h6v4" />
                  <path d="M9 10h.01M12 10h.01M15 10h.01M9 13h.01M12 13h.01M15 13h.01" />
                </svg>

                <p className="truncate text-[10px] text-[var(--text-faint)]">
                  {user.college}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5">

          {/* View */}
          <Link
            href={`/profile/${user.userId}`}
            className="
              inline-flex items-center gap-1.5
              rounded-lg
              border border-[var(--border)]
              bg-[var(--panel-2)]
              px-3 py-1.5
              text-[11px] font-semibold
              text-[var(--text-dim)]
              shadow-[var(--shadow-sm)]
              transition-all duration-150 ease-out
              hover:border-[var(--timeline-accent)]
              hover:bg-[var(--panel-2)]
              hover:text-[var(--text)]
              hover:shadow-[var(--shadow-md)]
              active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
            "
          >
            <span className="hidden sm:inline">View</span>

            <svg
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </Link>

          {myEmail && (
            <>
              {/* Add */}
              {user.status === "none" && (
  <button
    onClick={() => sendRequest(myEmail, user.email)}
    disabled={sending}
    className="
      inline-flex items-center justify-center gap-1.5
      rounded-lg
      bg-[var(--btn-primary-bg)]
      px-3 py-1.5
      text-[11px] font-semibold
      text-[var(--btn-primary-text)]
      shadow-[var(--shadow-sm)]
      transition-all duration-150 ease-out

      hover:bg-[var(--timeline-accent)]
      hover:text-white
      hover:shadow-[var(--shadow-md)]

      active:bg-[var(--timeline-accent)]
      active:text-white
      active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]

      disabled:cursor-not-allowed
      disabled:bg-[var(--panel-2)]
      disabled:text-[var(--text-faint)]
      disabled:shadow-none

      cursor-pointer
    "
  >
    {sending ? (
      <svg
        className="h-3.5 w-3.5 animate-spin"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
    ) : (
      <>
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>

        <span>Add</span>
      </>
    )}
  </button>
)}

              {/* Requested */}
              {isRequested && (
                <span
                  className="
                    inline-flex items-center gap-1.5
                    rounded-lg
                    border border-[var(--border)]
                    bg-[var(--warning-bg)]
                    px-3 py-1.5
                    text-[11px] font-semibold
                    text-[var(--warning)]
                  "
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--warning)]" />
                  Requested
                </span>
              )}

              {/* Accept */}
              {isReceived && (
                <button
                  onClick={() =>
                    acceptFriendRequest(myEmail, user.email)
                  }
                  disabled={accepting}
                  className="
                    inline-flex items-center gap-1.5
                    rounded-lg
                    bg-[var(--success-bg)]
                    px-3 py-1.5
                    text-[11px] font-semibold
                    text-[var(--success)]
                    transition-all duration-150 ease-out
                    hover:bg-[var(--success)]
                    hover:text-[var(--success-hover-text)]
                    hover:shadow-[var(--shadow-md)]
                    active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                    cursor-pointer
                  "
                >
                  {accepting ? (
                    <svg
                      className="h-3.5 w-3.5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                  ) : (
                    <>
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                      Accept
                    </>
                  )}
                </button>
              )}

              {/* Friends */}
              {isConnected && (
                <span
                  className="
                    hidden sm:inline-flex
                    items-center gap-1.5
                    rounded-lg
                    border border-[var(--border)]
                    bg-[var(--success-bg)]
                    px-3 py-1.5
                    text-[11px] font-semibold
                    text-[var(--success)]
                  "
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                  Friends
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserRelactionCard;