"use client";

import { useEffect, useState, useTransition } from "react";

type Props = {
  cooldownTime: number;
  lastRefresh?: Date | null;
  onClick: () => Promise<any>;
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
    const interval = setInterval(() => {
      if (!lastTime) return;
      const diff = Date.now() - new Date(lastTime).getTime();
      setRemaining(Math.max(0, cooldownTime - diff));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastTime, cooldownTime]);

  const handleClick = () => {
    if (remaining > 0) return;
    startTransition(async () => {
      const res = await onClick();
      if (res?.success === false && res?.remaining) {
        setRemaining(res.remaining);
        return;
      }
      setLastTime(new Date());
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={remaining > 0 || isPending}
      className={`px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${className}`}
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
