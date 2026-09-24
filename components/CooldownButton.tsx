"use client";

import { useEffect, useState, useTransition } from "react";

type RefreshResponse = {
  success?: boolean;
  remaining?: number;
} | void;

type Props = {
  cooldownTime: number;
  lastRefresh?: Date | null;
  onClick: () => Promise<RefreshResponse>;
  children?: React.ReactNode;
  className?: string;
};

export default function CooldownButton({
  cooldownTime,
  lastRefresh = null,
  onClick,
  children = "Click",
  className = "",
}: Props) {
  const [lastTime, setLastTime] = useState<Date | null>(lastRefresh);
  const [remaining, setRemaining] = useState(0);
  const [isPending, startTransition] = useTransition();

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!lastTime) {
      setRemaining(0);
      return;
    }

    // ⏱ compute instantly instead of waiting for the first tick
    const diff = Date.now() - new Date(lastTime).getTime();
    setRemaining(Math.max(0, cooldownTime - diff));

    const interval = setInterval(() => {
      const d = Date.now() - new Date(lastTime).getTime();
      setRemaining(Math.max(0, cooldownTime - d));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastTime, cooldownTime]);

  const handleClick = () => {
    if (remaining > 0 || isPending) return;
    startTransition(async () => {
      try {
        const res = await onClick();
        // 🚫 server rejected → backdate lastTime to server truth, no fake countdown
        if (res?.success === false) {
          const left = res.remaining ?? 0;
          setLastTime(new Date(Date.now() - Math.max(0, cooldownTime - left)));
          return;
        }
        setLastTime(new Date());
        // 🔥 show countdown on the next frame (server value wins for partial batches)
        const left = res?.remaining ?? 0;
        setRemaining(left > 0 ? left : cooldownTime);
      } catch {
        // ❌ failed → stay clickable so the user can retry
      }
    });
  };

  return (
   <button
  onClick={handleClick}
  disabled={remaining > 0 || isPending}
  className={
    className ||
    "px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-medium shadow-[var(--shadow-sm)] transition-all duration-200 ease-out cursor-pointer hover:bg-[var(--btn-primary-hover)] hover:shadow-[var(--shadow-md)] active:bg-[var(--btn-primary-active)] active:shadow-[var(--shadow-sm)] disabled:bg-[var(--panel-2)] disabled:text-[var(--text-faint)] disabled:border disabled:border-[var(--border)] disabled:shadow-none disabled:cursor-not-allowed disabled:hover:bg-[var(--panel-2)] disabled:hover:shadow-none"
  }
>
  {remaining > 0 ? (
    <span className="flex items-center gap-2">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {formatTime(remaining)}
    </span>
  ) : isPending ? (
    <span className="flex items-center gap-2">
      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      Processing
    </span>
  ) : (
    children
  )}
</button>
  );
}
