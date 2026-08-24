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
  onRefreshStart,
  onRefreshEnd,
}: RefreshButtonProps) {
  const [error, setError] = useState<string | null>(null);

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

      const fresh = await axios.post("/api/plateform/fetchPlatformData", { userId });
      onRefreshComplete(fresh.data.userData);

      return { success: true as const };
    } catch {
      showError("Refresh failed");
      return { success: false as const, remaining: 0 };
    } finally {
      onRefreshEnd?.();
    }
  };

  return (
    <>
      <CooldownButton
        cooldownTime={COOLDOWN}
        lastRefresh={lastRefresh}
        onClick={handleRefresh}
        className="font-mono text-[13px] font-bold text-[var(--text-dim)] bg-transparent border border-[var(--border)] px-[18px] py-2.5 rounded-[9px] flex items-center gap-2 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--text-dim)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
      >
        ⟳ Refresh Data
      </CooldownButton>
      {error && <span className="text-[12px] text-red-500">{error}</span>}
    </>
  );
}
