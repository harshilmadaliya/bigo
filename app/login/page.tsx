
"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
// import { PageSkeleton } from "@/components/CardSkeleton";

import { useRouter } from "next/navigation";
import BigOLoader from "@/components/BigOLoader";

const Page = () => {
  const { data: session, status } = useSession();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      setIsSigningIn(false);
    }
  }, [status]);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;

    setIsSigningIn(true);

    try {
      await signIn("google");
    } catch {
      setIsSigningIn(false);
    }
  };

  const handleGoToProfile = () => {
    router.push("/profile");
  };

  if (status === "loading") {
    return <BigOLoader />;
  }

  /*
   * Already authenticated user
   */
  if (
    status === "authenticated" &&
    (session?.user as User).userId
  ) {
    return (
      <div
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-5"
        style={{
          background: "var(--bg)",
          color: "var(--text)",
        }}
      >
        {/* Background grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(
                to right,
                color-mix(in srgb, var(--border) 30%, transparent) 1px,
                transparent 1px
              ),
              linear-gradient(
                to bottom,
                color-mix(in srgb, var(--border) 30%, transparent) 1px,
                transparent 1px
              )
            `,
            backgroundSize: "48px 48px",
            maskImage:
              "linear-gradient(to bottom, black 0%, transparent 80%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, transparent 80%)",
          }}
        />

        {/* Accent line */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-px w-40 -translate-x-1/2"
          style={{
            background: "var(--timeline-accent)",
            opacity: 0.65,
          }}
        />

        <div className="relative w-full max-w-[410px]">
          <div
            className="rounded-2xl border p-7 text-center sm:p-8"
            style={{
              background: "var(--panel)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            {/* Success icon */}
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border animate-[fadeInScale 450ms ease-out]"
              style={{
                background:
                  "color-mix(in srgb, var(--success) 8%, var(--panel))",
                borderColor:
                  "color-mix(in srgb, var(--success) 22%, var(--border))",
              }}
            >
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                style={{
                  color: "var(--success)",
                }}
              >
                <path
                  d="M5 13l4 4L19 7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Text */}
            <div className="mt-5">
              <p
                className="text-[12px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  color: "var(--timeline-accent)",
                }}
              >
                Welcome back
              </p>

              <h2
                className="mt-2 text-2xl font-bold tracking-tight"
                style={{
                  color: "var(--text)",
                }}
              >
                You are logged in
              </h2>

              <p
                className="mx-auto mt-2 max-w-[300px] text-[13px] leading-6"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Your BigOh account is ready. Continue to your
                profile to view your coding journey.
              </p>
            </div>

            {/* Profile button */}
            <button
              type="button"
              onClick={handleGoToProfile}
              className="group mt-7 flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border px-5 text-[13px] font-semibold transition-all duration-200 ease-out"
              style={{
                background: "var(--btn-primary-bg)",
                borderColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
                boxShadow: "var(--shadow-sm)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "var(--timeline-accent)";
                e.currentTarget.style.borderColor =
                  "var(--timeline-accent)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-md)";
                e.currentTarget.style.transform =
                  "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background =
                  "var(--btn-primary-bg)";
                e.currentTarget.style.borderColor =
                  "var(--btn-primary-bg)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-sm)";
                e.currentTarget.style.transform =
                  "translateY(0)";
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform =
                  "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-sm)";
              }}
            >
              <span>Go to Profile</span>

              <svg
                className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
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
            </button>

            {/* Small status */}
            <div className="mt-4 flex items-center justify-center gap-2">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: "var(--success)",
                }}
              />

              <span
                className="text-[10px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Account connected
              </span>
            </div>
          </div>

          <p
            className="mt-5 text-center text-[10px]"
            style={{
              color: "var(--text-faint)",
            }}
          >
            Track it. Improve it. Repeat.
          </p>
        </div>

        {/* Local animation */}
        <style jsx>{`
          @keyframes fadeInScale {
            0% {
              opacity: 0;
              transform: scale(0.8);
            }

            100% {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </div>
    );
  }

  /*
   * Login page
   */
  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Background grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(
              to right,
              color-mix(in srgb, var(--border) 35%, transparent) 1px,
              transparent 1px
            ),
            linear-gradient(
              to bottom,
              color-mix(in srgb, var(--border) 35%, transparent) 1px,
              transparent 1px
            )
          `,
          backgroundSize: "48px 48px",
          maskImage:
            "linear-gradient(to bottom, black 0%, transparent 75%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, transparent 75%)",
        }}
      />

      {/* Accent detail */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-px w-40 -translate-x-1/2"
        style={{
          background: "var(--timeline-accent)",
          opacity: 0.65,
        }}
      />

      <div className="relative flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-[410px]">
          {/* Header */}
          <div className="mb-7 text-center flex-row justify-center">
            <div
              className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
               <span
                className="flex h-12 w-12 items-center justify-center rounded-xl font-mono text-lg font-bold text-white shrink-0 transition-transform duration-200 ease-out "
                style={{ background: "var(--timeline-accent)" }}
              >
                O&#40;
              </span>
            </div>

            <p
              className="text-[10px] font-semibold uppercase tracking-[0.2em] mx-auto"
              style={{
                color: "var(--timeline-accent)",
              }}
            >
              BigOh
            </p>

            <h1
              className="mt-2 text-2xl font-semibold tracking-tight"
              style={{
                color: "var(--text)",
              }}
            >
              Welcome back
            </h1>

            <p
              className="mx-auto mt-2 max-w-[300px] text-xs leading-5"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Sign in to track your coding progress, contests,
              ratings, and consistency.
            </p>
          </div>

          {/* Login Card */}
          <div
            className="rounded-2xl border p-6 sm:p-7"
            style={{
              background: "var(--panel)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <div className="mb-5">
              <p
                className="text-xs font-semibold"
                style={{
                  color: "var(--text)",
                }}
              >
                Sign in to continue
              </p>

              <p
                className="mt-1 text-[11px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Use your Google account to access your profile.
              </p>
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              className="group flex w-full items-center justify-center gap-3 rounded-xl border px-5 py-3 text-sm font-semibold transition-all duration-150 ease-out disabled:cursor-not-allowed disabled:translate-y-0"
              style={{
                background: isSigningIn
                  ? "var(--panel-2)"
                  : "var(--panel)",
                borderColor: isSigningIn
                  ? "var(--timeline-accent)"
                  : "var(--border)",
                color: "var(--text)",
                boxShadow: "var(--shadow-sm)",
                opacity: isSigningIn ? 0.9 : 1,
              }}
              onMouseEnter={(e) => {
                if (isSigningIn) return;

                e.currentTarget.style.background =
                  "var(--panel-2)";
                e.currentTarget.style.borderColor =
                  "var(--timeline-accent)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-md)";
                e.currentTarget.style.transform =
                  "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                if (isSigningIn) return;

                e.currentTarget.style.background =
                  "var(--panel)";
                e.currentTarget.style.borderColor =
                  "var(--border)";
                e.currentTarget.style.boxShadow =
                  "var(--shadow-sm)";
                e.currentTarget.style.transform =
                  "translateY(0)";
              }}
              onMouseDown={(e) => {
                if (isSigningIn) return;

                e.currentTarget.style.transform =
                  "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "inset 0 1px 3px rgba(20,19,17,0.14)";
              }}
            >
              {isSigningIn ? (
                <>
                  <span
                    className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--timeline-accent)]"
                    aria-hidden="true"
                  />

                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  {/* Google Icon */}
                  <svg
                    className="h-5 w-5 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    />

                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />

                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />

                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>

                  <span>Continue with Google</span>

                  <svg
                    className="ml-auto h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    style={{
                      color: "var(--text-faint)",
                    }}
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

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{
                  background: "var(--border)",
                }}
              />

              <span
                className="text-[9px] uppercase tracking-wider"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Secure sign in
              </span>

              <div
                className="h-px flex-1"
                style={{
                  background: "var(--border)",
                }}
              />
            </div>

            {/* Information */}
            <div
              className="rounded-xl border px-3.5 py-3"
              style={{
                background: "var(--panel-2)",
                borderColor: "var(--border-soft)",
              }}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border"
                  style={{
                    background: "var(--panel)",
                    borderColor: "var(--border)",
                  }}
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    style={{
                      color: "var(--timeline-accent)",
                    }}
                  >
                    <path
                      d="M12 15v2m-4-6a4 4 0 1 1 8 0v2H8v-2Z"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <rect
                      x="5"
                      y="13"
                      width="14"
                      height="8"
                      rx="2"
                      strokeWidth="1.7"
                    />
                  </svg>
                </div>

                <div>
                  <p
                    className="text-[10px] font-semibold"
                    style={{
                      color: "var(--text-dim)",
                    }}
                  >
                    Your data stays connected
                  </p>

                  <p
                    className="mt-0.5 text-[9px] leading-4"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Your profile and platform statistics are
                    linked to your account after signing in.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p
            className="mt-5 text-center text-[10px]"
            style={{
              color: "var(--text-faint)",
            }}
          >
            Track it. Improve it. Repeat.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;

