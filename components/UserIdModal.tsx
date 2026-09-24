"use client";
import axios from "axios";
import { useState, useEffect } from "react";

export default function UserIdModal({ onClose, email, name, image }: any) {
  const [userId, setUserId] = useState("");
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!userId) {
      setIsAvailable(null);
      return;
    }

    const delay = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/login/isUserIdAvaiable?userId=${userId}`);
        setIsAvailable(res.data.available);
      } catch {
        setIsAvailable(null);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delay);
  }, [userId]);

  const handleSubmit = async () => {
    if (!isAvailable) return;
    setSubmitting(true);
    try {
      await axios.post("/api/login/setUserId", {
        name,
        email,
        image,
        userId,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl animate-in">
        <div className="text-center space-y-2 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold">Choose Your User ID</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            This will be your unique public identifier
          </p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">@</span>
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              placeholder="username"
              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
              autoFocus
            />
          </div>

          <div className="h-5">
            {loading && (
              <p className="text-sm text-zinc-400 flex items-center gap-2">
                <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Checking...
              </p>
            )}
            {isAvailable === true && !loading && (
              <p className="text-sm text-[var(--success)] flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Available
              </p>
            )}
            {isAvailable === false && !loading && (
              <p className="text-sm text-[var(--danger)] flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Taken
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-[var(--text)] text-sm font-medium transition-colors duration-200 hover:bg-[var(--panel-2)] hover:border-[var(--text-faint)] cursor-pointer"
            >
              Skip
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isAvailable || submitting}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-medium shadow-[var(--shadow-sm)] transition-colors duration-200 cursor-pointer hover:bg-[var(--btn-primary-hover)] hover:shadow-[var(--shadow-md)] active:bg-[var(--btn-primary-active)] active:shadow-[var(--shadow-sm)] disabled:bg-[var(--panel-2)] disabled:text-[var(--text-faint)] disabled:shadow-none disabled:cursor-not-allowed disabled:hover:bg-[var(--panel-2)] disabled:hover:shadow-none"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving
                </span>
              ) : (
                "Submit"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
