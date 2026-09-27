"use client";

import Link from "next/link";
import { UserDetails, FriendsData } from "@/lib/profile/types";
import FriendsWidget from "./FriendsWidget";
import { useState } from "react";

interface ProfileHeaderProps {
  details: UserDetails;
  userId: string;
  friendsData: FriendsData;
  isOwnProfile: boolean;
  onAcceptFriend?: (fromEmail: string) => void;
  onDeclineFriend?: (fromEmail: string) => void;
  onRemoveFriend?: (friendEmail: string) => void;
  onCancelFriendRequest?: (toEmail: string) => void;
  onRefreshFriends?: () => Promise<FriendsData> | FriendsData;
  refreshButton?: React.ReactNode;
}

export default function ProfileHeader({
  details,
  userId,
  friendsData,
  isOwnProfile,
  onAcceptFriend,
  onDeclineFriend,
  onRemoveFriend,
  onCancelFriendRequest,
  onRefreshFriends,
  refreshButton,
}: ProfileHeaderProps) {
  const [imageError, setImageError] = useState(false);

  const chips = [
    { label: details.college, show: !!details.college },
    {
      label: `${details.degree || ""}${details.degree && details.branch ? ", " : ""}${details.branch || ""}`,
      show: !!(details.degree || details.branch),
    },
    {
      label: details.yearOfGraduation
        ? `Class of ${details.yearOfGraduation}`
        : "",
      show: !!details.yearOfGraduation,
    },
    { label: details.country, show: !!details.country },
  ].filter((c) => c.show);

  const socialIcons = [
    { key: "gh", url: details.github, show: !!details.github },
    { key: "in", url: details.linkedin, show: !!details.linkedin },
    { key: "tw", url: details.twitter, show: !!details.twitter },
    { key: "ig", url: details.instagram, show: !!details.instagram },
  ].filter((s) => s.show);

  const memberDate = details.createdAt
    ? new Date(details.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="flex gap-6 items-start mb-7 max-md:flex-col">
      <div className="flex flex-col self-stretch">
        <div className="mx-auto">
          {details.imageUrl && !imageError  ? (
            <img
              src={details.imageUrl}
              alt="avatar"
              className="w-[84px] h-[84px] rounded-[18px] object-cover border border-[var(--border)] shrink-0"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-[84px] h-[84px] rounded-[18px] border border-[var(--border)] shrink-0 flex items-center justify-center text-[28px] font-[family-name:var(--font-space-grotesk)] font-bold text-[var(--text-dim)] bg-[var(--panel-2)]">
              {(details.name || "U").charAt(0).toUpperCase()}
            </div>
          )}
          {memberDate && (
            <span className="font-mono text-[11.5px] text-[var(--text-faint)] pb-2">
              joined {memberDate}
            </span>
          )}
        </div>
        {isOwnProfile && (
  <div className="mt-auto pt-3">
    <Link
      href="/profile/edit"
      className="
        font-mono
        text-[13px]
        font-bold
        bg-[var(--btn-primary-bg)]
        text-[var(--btn-primary-text)]
        border border-transparent
        px-[8px]
        py-1.5
        rounded-[9px]
        flex items-center gap-2
        no-underline
        cursor-pointer
        shadow-[var(--shadow-sm)]
        transition-all duration-200 ease-out
        hover:-translate-y-0.5
        hover:bg-[var(--timeline-accent)]
        hover:text-white
        hover:border-[var(--timeline-accent)]
        hover:shadow-[var(--shadow-md)]
        active:translate-y-0
        active:bg-[var(--timeline-accent)]
        active:text-white
        active:border-[var(--timeline-accent)]
        active:shadow-[var(--shadow-sm)]
      "
    >
      ✎ Edit Profile
    </Link>
  </div>
)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="font-[family-name:var(--font-space-grotesk)] font-bold text-[28px] tracking-[-0.01em] m-0 text-[var(--text)]">
            {details.name || "User"}
          </h1>
          <span className="font-mono text-[13px] text-[var(--text-faint)]">
            @{userId}
          </span>
        </div>

        {details.bio && (
          <p className="text-[14.5px] text-[var(--text-dim)] my-2 max-w-[520px]">
            {details.bio}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {chips.map((chip, i) => (
            <span
              key={i}
              className="font-mono text-[12.5px] text-[var(--text-dim)] bg-[var(--panel)] border border-[var(--border)] px-2.5 py-1 rounded-full"
            >
              {chip.label}
            </span>
          ))}
        </div>

        <div className="flex gap-2.5 mt-3.5">
          {socialIcons.map((s) => (
            <a
              key={s.key}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-auto h-[30px] px-2 rounded-[9px] border border-[var(--border)] flex items-center justify-center text-[12px] font-mono text-[var(--text-faint)] no-underline transition-all duration-200 hover:border-[var(--hover-border)] hover:text-[var(--text)] hover:-translate-y-0.5"
            >
              {s.url}
            </a>
          ))}
        </div>
      </div>

      <div className="self-stretch">
        <div className="flex flex-col items-end gap-3 shrink-0 max-md:flex-row max-md:w-full justify-between h-full">
          {isOwnProfile && (
            <>
              {refreshButton}
              {/* <Link
              href="/profile/edit"
              className="font-mono text-[13px] font-bold text-[var(--bg)] bg-[var(--text)] border-none px-[18px] py-2.5 rounded-[9px] flex items-center gap-2 no-underline cursor-pointer transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
            >
              ✎ Edit Profile
            </Link> */}
            </>
          )}

          {/* <div className=""> */}
          <div className="mt-auto">
            {isOwnProfile && (
              <FriendsWidget
                data={friendsData}
                isOwnProfile={isOwnProfile}
                onAccept={onAcceptFriend}
                onDecline={onDeclineFriend}
                onRemove={onRemoveFriend}
                onCancelRequest={onCancelFriendRequest}
                onRefresh={onRefreshFriends}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
