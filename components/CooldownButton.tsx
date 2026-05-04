"use client";

import { useEffect, useState, useTransition } from "react";

type Props = {
  cooldownTime: number; // ms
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

  // format mm:ss
  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const secStr = seconds < 10 ? `0${seconds}` : seconds;
    return `${minutes}:${secStr}`;
  };

  // timer
  useEffect(() => {
    const interval = setInterval(() => {
      if (!lastTime) return;

      const diff = Date.now() - new Date(lastTime).getTime();
      const rem = Math.max(0, cooldownTime - diff);

      setRemaining(rem);
    }, 1000);

    return () => clearInterval(interval);
  }, [lastTime, cooldownTime]);

  // click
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
      className={`px-4 py-2 rounded bg-blue-500 text-white disabled:bg-gray-400 ${className}`}
    >
      {remaining > 0
        ? `Wait ${formatTime(remaining)}`
        : isPending
        ? "Processing..."
        : children}
    </button>
  );
}