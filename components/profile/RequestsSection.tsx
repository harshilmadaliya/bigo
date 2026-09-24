"use client";

import { useState } from "react";
import { Check, Loader2, UserPlus, X } from "lucide-react";

type Request = {
  id: number;
  fromEmail: string | null;
  name: string | null;
  userId: string | null;
  image: string | null;
};

type RequestsSectionProps = {
  requestList: Request[];
  onAccept: (fromEmail: string | null) => Promise<void>;
  onReject: (fromEmail: string | null) => Promise<void>;
};

export default function RequestsSection({
  requestList,
  onAccept,
  onReject,
}: RequestsSectionProps) {
  const [acceptProcessing, setAcceptProcessing] = useState<string | null>(null);
  const [rejectProcessing, setRejectProcessing] = useState<string | null>(null);

  if (requestList.length === 0) return null;

  const handleAccept = async (fromEmail: string | null) => {
    if (!fromEmail) return;
    setAcceptProcessing(fromEmail);
    await onAccept(fromEmail);
    setAcceptProcessing(null);
  };

  const handleReject = async (fromEmail: string | null) => {
    if (!fromEmail) return;
    setRejectProcessing(fromEmail);
    await onReject(fromEmail);
    setRejectProcessing(null);
  };

  return (
    <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-5">
      <div className="flex items-center gap-2 mb-4">
        <UserPlus size={18} className="text-[var(--warning)]" />
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
          Friend Requests
        </h2>
        <span className="text-xs text-zinc-400">({requestList.length})</span>
      </div>

      <div className="space-y-2">
        {requestList.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-all duration-200"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {r.name?.charAt(0) || "U"}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  {r.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  @{r.userId}
                </p>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => handleAccept(r.fromEmail)}
                disabled={acceptProcessing === r.fromEmail}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--success-bg)] text-[var(--success)] font-medium transition-colors duration-200 hover:bg-[var(--success)] hover:text-[var(--success-hover-text)] disabled:opacity-50 cursor-pointer"
              >
                {acceptProcessing === r.fromEmail ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Check size={12} />
                )}
                Accept
              </button>
              <button
                onClick={() => handleReject(r.fromEmail)}
                disabled={rejectProcessing === r.fromEmail}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] transition-colors duration-200 hover:bg-[var(--danger)] hover:text-white disabled:opacity-50 cursor-pointer"
              >
                {rejectProcessing === r.fromEmail ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <X size={12} />
                )}
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
