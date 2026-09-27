"use client";

import { useState } from "react";
import axios from "axios";
import CooldownButton from "@/components/CooldownButton";
import { triggerRefresh } from "@/actions/refresh";
import { UserData } from "@/lib/profile/types";

interface RefreshButtonProps {
  leetcodeProfile: string;
  codeforcesProfile: string;
  currentUserEmail: string;
  userId: string;
  lastRefresh?: Date | null;
  onRefreshComplete: (data: UserData) => void;
  onLastRefreshUpdate?: (date: Date) => void;
  onRefreshStart?: () => void;
  onRefreshEnd?: () => void;
}

const COOLDOWN = Number(process.env.NEXT_PUBLIC_COOLDOWN_TIME) || 30000;

export default function RefreshButton({
  leetcodeProfile,
  codeforcesProfile,
  currentUserEmail,
  userId,
  lastRefresh = null,
  onRefreshComplete,
  onLastRefreshUpdate,
  onRefreshStart,
  onRefreshEnd,
}: RefreshButtonProps) {
  const [error, setError] = useState<string | null>(null);

  const formatRelativeTime = (date: Date) => {
    const now = Date.now();
    const diffMs = now - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffDay > 0) return `${diffDay}d ago`;
    if (diffHr > 0) return `${diffHr}h ago`;
    if (diffMin > 0) return `${diffMin}m ago`;
    return "just now";
  };

  const formatAbsoluteTime = (date: Date) => {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  const handleRefresh = async () => {
    setError(null);

    if (!leetcodeProfile && !codeforcesProfile) {
      showError("No platforms connected");
      return { success: false as const, remaining: 0 };
    }

    onRefreshStart?.();
    try {
      const res = await triggerRefresh(
        currentUserEmail,
        leetcodeProfile,
        codeforcesProfile,
        COOLDOWN,
      );

      // 🚫 still cooling down on the server (e.g. another tab refreshed)
      if (!res || res.success === false) {
        return { success: false as const, remaining: res?.remaining ?? 0 };
      }

      const fresh = await axios.post("/api/plateform/fetchPlatformData", {
        userId,
      });
      onRefreshComplete(fresh.data.userData);
      onLastRefreshUpdate?.(new Date());

      return { success: true as const };
    } catch {
      showError("Refresh failed");
      return { success: false as const, remaining: 0 };
    } finally {
      onRefreshEnd?.();
    }
  };

  return (
    <div
      className="flex flex-col-reverse items-center  
    
    "
    >
      <div>
        {error ? (
          <span className="text-[12px] text-[var(--danger)]">{error}</span>
        ) : (
          lastRefresh && (
            <span className="font-mono text-[11px] text-[var(--text-faint)]">
             
              {formatRelativeTime(new Date(lastRefresh))} ·{" "}
              {formatAbsoluteTime(new Date(lastRefresh))}
            </span>
          )
        )}
        {/* {lastRefresh &&} */}
      </div>
      <CooldownButton
        cooldownTime={COOLDOWN}
        lastRefresh={lastRefresh}
        onClick={handleRefresh}
        className="
    font-mono text-[13px]
    border font-bold
    bg-[var(--btn-primary-bg)]
    text-[var(--btn-primary-text)]
    px-[18px] py-2.5
    rounded-[9px]
    flex items-center gap-2
    cursor-pointer
    disabled:cursor-not-allowed

    shadow-[var(--shadow-sm)]

    transition-all duration-200 ease-out

    hover:-translate-y-0.5
    hover:shadow-[var(--shadow-md)]
    hover:bg-[var(--timeline-accent)]
    hover:border-[var(--timeline-accent)]
    hover:text-white

    active:translate-y-0
    active:shadow-[var(--shadow-sm)]
    active:bg-[var(--timeline-accent)]
    active:border-[var(--timeline-accent)]
    active:text-white
  "
      >
        ⟳ Refresh Data
      </CooldownButton>
    </div>
  );
}
