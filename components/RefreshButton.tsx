"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { triggerBatchRefresh } from "@/actions/refresh";

function storageKey(emails: string[]): string {
  const sorted = [...emails].sort().join("|");
  return "refresh_cooldown_" + sorted;
}

function loadCooldown(key: string, cooldownMs: number) {
  const stored = localStorage.getItem(key);
  if (stored) {
    const ts = parseInt(stored, 10);
    if (!isNaN(ts)) {
      const elapsed = Date.now() - ts;
      if (elapsed < cooldownMs) {
        return { lastRefresh: ts, remaining: cooldownMs - elapsed };
      }
      localStorage.removeItem(key);
    }
  }
  return { lastRefresh: 0, remaining: 0 };
}

type Props = {
  userEmails: string[];
  cooldownSeconds?: number;
  label?: string;
  variant?: "icon" | "button";
};

function formatTime(ms: number) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ":" + s.toString().padStart(2, "0");
}

export default function RefreshButton({
  userEmails,
  cooldownSeconds = 60,
  label = "Refresh",
  variant = "button",
}: Props) {
  const router = useRouter();
  const cooldownMs = cooldownSeconds * 1000;
  const key = storageKey(userEmails);
  const init = loadCooldown(key, cooldownMs);
  const [lastRefresh, setLastRefresh] = useState(init.lastRefresh);
  const [remaining, setRemaining] = useState(init.remaining);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!lastRefresh) return;
    const interval = setInterval(() => {
      const rem = cooldownMs - (Date.now() - lastRefresh);
      if (rem <= 0) {
        localStorage.removeItem(key);
      }
      setRemaining(Math.max(0, rem));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastRefresh, cooldownMs, key]);

  const handleClick = () => {
    if (remaining > 0 || isPending) return;

    startTransition(async () => {
      try {
        await triggerBatchRefresh(userEmails);
        const now = Date.now();
        localStorage.setItem(key, String(now));
        setLastRefresh(now);
        setRemaining(cooldownMs);
        router.refresh();
      } catch (err) {
        console.error("Refresh failed:", err);
      }
    });
  };

  const iconOnly = variant === "icon";

  const baseClasses =
    "rounded-xl text-sm font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 bg-gradient-to-r from-blue-600 to-indigo-600 text-white";

  return (
    <button
      onClick={handleClick}
      disabled={remaining > 0 || isPending}
      className={
        iconOnly
          ? baseClasses + " p-2.5"
          : baseClasses + " px-4 py-2.5"
      }
    >
      {remaining > 0 ? (
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {iconOnly ? null : formatTime(remaining)}
        </span>
      ) : isPending ? (
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {iconOnly ? null : "Refreshing"}
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {iconOnly ? null : label}
        </span>
      )}
    </button>
  );
}
