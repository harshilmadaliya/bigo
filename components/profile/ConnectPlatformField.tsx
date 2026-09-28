
"use client";

import {
  PLATFORM_HANDLE_LABEL,
  PLATFORM_LABEL,
  type Platform,
} from "@/lib/profile/platforms";

interface ConnectPlatformFieldProps {
  platform: Platform;
  value: string;
  loading: boolean;
  connected: boolean;
  error: string | null;
  onChange: (value: string) => void;
  onConnect: () => void;
  showHeader?: boolean;
}

export default function ConnectPlatformField({
  platform,
  value,
  loading,
  connected,
  error,
  onChange,
  onConnect,
  showHeader = true,
}: ConnectPlatformFieldProps) {
  const isLeetcode = platform === "leetcode";

  return (
    <>
      {/* Platform header */}

      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`
                flex h-8 w-8 items-center justify-center
                rounded-lg
                ${
                  isLeetcode
                    ? "bg-[var(--lc-dim)] text-[var(--lc)]"
                    : "bg-[var(--cf-dim)] text-[var(--cf)]"
                }
              `}
            >
              {isLeetcode ? (
                <span className="text-sm font-bold">L</span>
              ) : (
                <span className="text-sm font-bold">C</span>
              )}
            </span>

            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                {PLATFORM_LABEL[platform]}
              </p>

              <p className="text-[10px] text-[var(--text-faint)]">
                {isLeetcode
                  ? "Contest & problem statistics"
                  : "Rating & contest statistics"}
              </p>
            </div>
          </div>

          <span
            className={`
              h-2 w-2 rounded-full
              ${
                connected
                  ? isLeetcode
                    ? "bg-[var(--lc)]"
                    : "bg-[var(--cf)]"
                  : "bg-[var(--border)]"
              }
            `}
          />
        </div>
      )}

      {/* Input */}

      <div className={showHeader ? "mt-4" : ""}>
        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-[var(--text-faint)]">
          {isLeetcode ? "Username" : "Handle"}
        </label>

        <div className="flex gap-2">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={loading}
            placeholder={
              isLeetcode ? "LeetCode username" : "Codeforces handle"
            }
            className="
              min-w-0 flex-1
              rounded-lg
              border border-[var(--border)]
              bg-[var(--panel)]
              px-3 py-2
              text-xs
              text-[var(--text)]
              placeholder:text-[var(--text-faint)]
              outline-none
              transition-all duration-150

              hover:border-[var(--text-faint)]

              focus:border-[var(--timeline-accent)]
              focus:shadow-[var(--shadow-sm)]

              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          />

          <button
            type="button"
            onClick={onConnect}
            disabled={loading || !value.trim()}
            className={`
              shrink-0
              min-w-[92px]
              rounded-lg
              px-3.5
              py-2
              text-xs
              font-semibold
              cursor-pointer
              border
              transition-all duration-150 ease-out

              disabled:cursor-not-allowed
              disabled:border-[var(--border)]
              disabled:bg-[var(--panel)]
              disabled:text-[var(--text-faint)]
              disabled:shadow-none

              ${
                isLeetcode
                  ? "border-[var(--lc)] bg-[var(--lc)] text-white hover:shadow-[var(--shadow-md)]"
                  : "border-[var(--cf)] bg-[var(--cf)] text-white hover:shadow-[var(--shadow-md)]"
              }

              active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.25)]
            `}
          >
            {loading ? (
              <>
                <span className="inline-flex items-center justify-center gap-1.5">
                  <svg
                    className="h-3.5 w-3.5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="opacity-30"
                    />

                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>

                  <span>Connecting...</span>
                </span>
              </>
            ) : connected ? (
              "Reconnect"
            ) : (
              "Connect"
            )}
          </button>
        </div>
      </div>

      {/* Status */}

      <div className="mt-3 flex items-start gap-1.5">
        <span
          className={`
            mt-1 h-1.5 w-1.5 shrink-0 rounded-full
            ${
              error
                ? "bg-[var(--danger)]"
                : connected
                  ? isLeetcode
                    ? "bg-[var(--lc)]"
                    : "bg-[var(--cf)]"
                  : "bg-[var(--text-faint)]"
            }
          `}
        />

        <span
          className={`
            text-[10px]
            ${
              error
                ? "text-[var(--danger)]"
                : "text-[var(--text-faint)]"
            }
          `}
        >
          {error
            ? error
            : loading
              ? "Connecting to platform..."
              : connected
                ? "Connected"
                : value.trim()
                  ? `Enter ${PLATFORM_HANDLE_LABEL[platform]} and connect`
                  : "Not connected"}
        </span>
      </div>
    </>
  );
}
