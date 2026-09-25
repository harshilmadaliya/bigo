"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export default function UserIdModal({
  onClose,
  onSuccess,
  email,
  name,
  image,
}: {
  onClose : any
  onSuccess: () => Promise<void> | void;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}) {
  const [userId, setUserId] = useState("");
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!userId) {
      setIsAvailable(null);
      setLoading(false);
      return;
    }

    const delay = setTimeout(async () => {
      setLoading(true);

      try {
        const res = await axios.get(
          `/api/login/isUserIdAvaiable?userId=${userId}`,
        );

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
    if (!isAvailable || submitting) return;

    setSubmitting(true);

    try {
      await axios.post("/api/login/setUserId", {
        name,
        email,
        image,
        userId,
      });

      await onSuccess();
    } catch (error) {
      console.error("Failed to save User ID:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{
          background:
            "color-mix(in srgb, var(--bg) 72%, transparent)",
          backdropFilter: "blur(7px)",
          WebkitBackdropFilter: "blur(7px)",
        }}
      >
        {/* Modal */}
        <div
          className="w-full max-w-[400px] overflow-hidden rounded-2xl border"
          style={{
            background: "var(--panel)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-lg)",
          }}
        >
          {/* Accent line */}
          <div
            className="h-px w-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--timeline-accent), transparent)",
              opacity: 0.75,
            }}
          />

          <div className="p-6 sm:p-7">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start gap-3.5">
                {/* Icon */}
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    background:
                      "color-mix(in srgb, var(--timeline-accent) 9%, var(--panel))",
                    borderColor:
                      "color-mix(in srgb, var(--timeline-accent) 25%, var(--border))",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    style={{
                      color: "var(--timeline-accent)",
                    }}
                  >
                    <path
                      d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />

                    <path
                      d="M5 21a7 7 0 0 1 14 0"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />

                    <path
                      d="M18.5 10.5h3M20 9v3"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Heading */}
                <div className="min-w-0 pt-0.5">
                  <p
                    className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
                    style={{
                      color: "var(--timeline-accent)",
                    }}
                  >
                    Profile setup
                  </p>

                  <h2
                    className="text-[17px] font-semibold tracking-tight"
                    style={{
                      color: "var(--text)",
                    }}
                  >
                    Choose your User ID
                  </h2>

                  <p
                    className="mt-1.5 text-[11px] leading-4.5"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Pick a unique ID that others can use to find your
                    profile.
                  </p>
                </div>
              </div>
            </div>

            {/* User preview */}
            {(name || email) && (
              <div
                className="mb-5 flex items-center gap-3 rounded-xl border px-3.5 py-3"
                style={{
                  background: "var(--panel-2)",
                  borderColor: "var(--border-soft)",
                }}
              >
                {/* Avatar */}
                {image ? (
                  <img
                    src={image}
                    alt=""
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold"
                    style={{
                      background: "var(--panel)",
                      borderColor: "var(--border)",
                      color: "var(--timeline-accent)",
                    }}
                  >
                    {(name?.[0] || email?.[0] || "U").toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  {name && (
                    <p
                      className="truncate text-[11px] font-semibold"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      {name}
                    </p>
                  )}

                  {email && (
                    <p
                      className="truncate text-[10px]"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      {email}
                    </p>
                  )}
                </div>

                <div
                  className="ml-auto shrink-0 rounded-full border px-2 py-1 text-[8px] font-semibold uppercase tracking-wide"
                  style={{
                    background: "var(--panel)",
                    borderColor: "var(--border)",
                    color: "var(--text-faint)",
                  }}
                >
                  Google
                </div>
              </div>
            )}

            {/* User ID field */}
            <div>
              <label
                className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em]"
                style={{
                  color: "var(--text-dim)",
                }}
              >
                Public User ID
              </label>

              <div
                className="group flex h-11 items-center rounded-xl border transition-all duration-150"
                style={{
                  background: "var(--panel-2)",
                  borderColor: userId
                    ? isAvailable === false
                      ? "var(--danger)"
                      : isAvailable === true
                        ? "var(--success)"
                        : "var(--border)"
                    : "var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                {/* @ prefix */}
                <span
                  className="pl-3.5 text-sm font-medium"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  @
                </span>

                <input
                  value={userId}
                  onChange={(e) =>
                    setUserId(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_]/g, ""),
                    )
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      isAvailable &&
                      !submitting
                    ) {
                      handleSubmit();
                    }
                  }}
                  placeholder="username"
                  autoFocus
                  spellCheck={false}
                  autoComplete="off"
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                  style={{
                    color: "var(--text)",
                  }}
                />

                {/* Input status */}
                <div className="mr-3 flex h-5 w-5 items-center justify-center">
                  {loading && (
                    <svg
                      className="h-3.5 w-3.5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="opacity-20"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      />

                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        style={{
                          color: "var(--timeline-accent)",
                        }}
                      />
                    </svg>
                  )}

                  {!loading && isAvailable === true && (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      style={{
                        color: "var(--success)",
                      }}
                    >
                      <path
                        d="m5 12 4 4L19 6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}

                  {!loading && isAvailable === false && (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      style={{
                        color: "var(--danger)",
                      }}
                    >
                      <path
                        d="M6 6l12 12M18 6 6 18"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </div>
              </div>

              {/* Availability message */}
              <div className="mt-2 min-h-[18px]">
                {loading && (
                  <p
                    className="flex items-center gap-1.5 text-[10px]"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Checking availability...
                  </p>
                )}

                {!loading && isAvailable === true && (
                  <p
                    className="flex items-center gap-1.5 text-[10px] font-medium"
                    style={{
                      color: "var(--success)",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        background: "var(--success)",
                      }}
                    />
                    This User ID is available
                  </p>
                )}

                {!loading && isAvailable === false && (
                  <p
                    className="flex items-center gap-1.5 text-[10px] font-medium"
                    style={{
                      color: "var(--danger)",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        background: "var(--danger)",
                      }}
                    />
                    This User ID is already taken
                  </p>
                )}

                {!loading && !userId && (
                  <p
                    className="text-[10px]"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Use 3–30 characters: letters, numbers, or underscores.
                  </p>
                )}
              </div>
            </div>

            {/* Continue button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!isAvailable || submitting}
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all duration-150 disabled:cursor-not-allowed"
              style={{
                background:
                  isAvailable && !submitting
                    ? "var(--btn-primary-bg)"
                    : "var(--panel-2)",
                borderColor:
                  isAvailable && !submitting
                    ? "var(--btn-primary-bg)"
                    : "var(--border)",
                color:
                  isAvailable && !submitting
                    ? "var(--btn-primary-text)"
                    : "var(--text-faint)",
                boxShadow:
                  isAvailable && !submitting
                    ? "var(--shadow-sm)"
                    : "none",
                opacity: submitting ? 0.85 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isAvailable || submitting) return;

                e.currentTarget.style.background =
                  "var(--btn-primary-hover)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-md)";
                e.currentTarget.style.transform =
                  "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                if (!isAvailable || submitting) return;

                e.currentTarget.style.background =
                  "var(--btn-primary-bg)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-sm)";
                e.currentTarget.style.transform =
                  "translateY(0)";
              }}
              onMouseDown={(e) => {
                if (!isAvailable || submitting) return;

                e.currentTarget.style.transform =
                  "translateY(0)";
              }}
            >
              {submitting ? (
                <>
                  <svg
                    className="h-3.5 w-3.5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-25"
                    />

                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  Saving your profile...
                </>
              ) : (
                <>
                  Continue to DSA Tracker

                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M5 12h14M13 6l6 6-6 6"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>

            {/* Footer note */}
            <div
              className="mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5"
              style={{
                background:
                  "color-mix(in srgb, var(--timeline-accent) 4%, var(--panel))",
                borderColor: "var(--border-soft)",
              }}
            >
              <svg
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                style={{
                  color: "var(--timeline-accent)",
                }}
              >
                <path
                  d="M12 3 5 6v5c0 4.5 2.9 8.2 7 10 4.1-1.8 7-5.5 7-10V6l-7-3Z"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />

                <path
                  d="m9 12 2 2 4-4"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p
                className="text-[11px] leading-4"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Your User ID will be visible on your public profile
                and can be used by friends to find you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}