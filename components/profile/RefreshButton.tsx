"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { UserData } from "@/lib/profile/types";

interface RefreshButtonProps {
  leetcodeProfile: string;
  codeforcesProfile: string;
  currentUserEmail: string;
  userId: string;
  onRefreshComplete: (data: UserData) => void;
  onRefreshStart?: () => void;
  onRefreshEnd?: () => void;
}

export default function RefreshButton({
  leetcodeProfile,
  codeforcesProfile,
  currentUserEmail,
  userId,
  onRefreshComplete,
  onRefreshStart,
  onRefreshEnd,
}: RefreshButtonProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // const COOLDOWN_MS = process.env.COOLDOWN_TIME ;
  const STORAGE_KEY = "profileRefreshTimestamp";

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((p) => Math.max(0, p - 1000)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const elapsed = Date.now() - Number(saved);
      const remaining = process.env.NEXT_PUBLIC_COOLDOWN_TIME as any - elapsed;
      if (remaining > 0) setCooldown(remaining);
    }
  }, []);

  const handleRefresh = async () => {
    if (refreshing || cooldown > 0) return;
    setRefreshing(true);
    setError(null);
    onRefreshStart?.();

    try {
      const calls: Promise<any>[] = [];
      if (leetcodeProfile) {
        calls.push(
          axios.post("/api/plateform/connectPlatform", {
            email: currentUserEmail,
            platform: "leetcode",
            handle: leetcodeProfile,
          }),
        );
      }
      if (codeforcesProfile) {
        calls.push(
          axios.post("/api/plateform/connectPlatform", {
            email: currentUserEmail,
            platform: "codeforces",
            handle: codeforcesProfile,
          }),
        );
      }

      if (calls.length === 0) {
        setError("No platforms connected");
        setTimeout(() => setError(null), 3000);
        return;
      }

      await Promise.all(calls);

      const fresh = await axios.post("/api/plateform/fetchPlatformData", { userId });
      onRefreshComplete(fresh.data.userData);

      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      setCooldown(process.env.NEXT_PUBLIC_COOLDOWN_TIME as any);
    } catch {
      setError("Refresh failed");
      setTimeout(() => setError(null), 3000);
    } finally {
      setRefreshing(false);
      onRefreshEnd?.();
    } 
  };

  return (
    <>
      <button
        onClick={handleRefresh}
        disabled={refreshing || cooldown > 0}
        className="font-mono text-[13px] font-bold text-[var(--text-dim)] bg-transparent border border-[var(--border)] px-[18px] py-2.5 rounded-[9px] flex items-center gap-2 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--text-dim)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
      >
        <span className={`inline-block transition-transform duration-500 ${refreshing ? 'animate-spin' : ''}`}>⟳</span>
        {refreshing ? 'Refreshing...' : cooldown > 0 ? `Wait ${Math.ceil(cooldown / 1000)}s` : 'Refresh Data'}
      </button>
      {error && <span className="text-[12px] text-red-500">{error}</span>}
    </>
  );
}
