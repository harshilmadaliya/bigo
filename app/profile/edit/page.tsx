"use client";

import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { useSession } from "next-auth/react";
import { redirect, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import ConnectPlatformField from "@/components/profile/ConnectPlatformField";
import { useConnectPlatform } from "@/lib/profile/useConnectPlatform";
import type { Platform } from "@/lib/profile/platforms";

export default function Page() {
  const { data: session, status } = useSession();
  const router = useRouter();
const [imageError, setImageError] = useState(false);

  const [form, setForm] = useState({
    name: "",
    bio: "",
    country: "",
    college: "",
    degree: "",
    branch: "",
    yearOfGraduation: "",
    imageUrl: "",
    instagram: "",
    linkedin: "",
    github: "",
    twitter: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const connectPlatform = useConnectPlatform({
    initialHandles: {
      leetcode: "",
      codeforces: "",
    },
    currentUserEmail: session?.user?.email ?? undefined,
  });

  const {
    state: connectState,
    setValue: setPlatformValue,
    connect: runConnect,
    disconnect: runDisconnect,
    isConnected: isPlatformConnected,
    hydrate: hydratePlatforms,
  } = connectPlatform;

  useEffect(() => {
    if (status !== "authenticated") return;

    const fetchUser = async () => {
      try {
        const res = await axios.post("/api/userDetails/getUserDetails", {
          email: session?.user?.email,
        });

        const data = res.data.data as UserDetails;

        setForm({
          name: data?.name || "",
          bio: data?.bio || "",
          country: data?.country || "",
          college: data?.college || "",
          degree: data?.degree || "",
          branch: data?.branch || "",
          yearOfGraduation: data?.yearOfGraduation || "",
          imageUrl: data?.imageUrl || "",
          instagram: data?.instagram || "",
          linkedin: data?.linkedin || "",
          github: data?.github || "",
          twitter: data?.twitter || "",
        });

        hydratePlatforms({
          leetcode: data.leetcodeProfile || "",
          codeforces: data.codeforcesProfile || "",
        });
      } catch (err) {
        console.error("Fetch error", err);
      } finally {
        setFetching(false);
      }
    };

    fetchUser();
  }, [status, session, hydratePlatforms]);

  if (status === "loading" || fetching) {
    return <PageSkeleton />;
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "bio" && value.length > 200) return;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      console.log(form);

      const res = await axios.post(
        "/api/userDetails/saveAndUpdateUserDetails",
        {
          ...form,
          email: session?.user?.email,
        },
      );

      if (!res.data) {
        alert(res.data.error || "Something went wrong");
        return;
      }

      alert("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Error updating profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* =========================================================
            TOP BAR
        ========================================================= */}

        <header className="mb-6 flex items-center justify-between gap-4 animate-[fadeIn_350ms_ease-out]">
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                router.replace(`/profile/${(session?.user as User).userId}`)
              }
              className="
                group
                flex h-9 w-9 items-center justify-center
                rounded-lg
                border border-[var(--border)]
                bg-[var(--panel)]
                text-[var(--text-dim)]
                shadow-[var(--shadow-sm)]
                transition-all duration-150 ease-out
                hover:border-[var(--timeline-accent)]
                hover:bg-[var(--panel-2)]
                hover:text-[var(--timeline-accent)]
                hover:shadow-[var(--shadow-md)]
                active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]
                cursor-pointer
              "
              aria-label="Back to profile"
            >
              <svg
                className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
            </button>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-faint)]">
                Profile
              </p>

              <h1 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
                Edit Profile
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs text-[var(--text-faint)] sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
            Changes are saved manually
          </div>
        </header>

        {/* =========================================================
            MAIN WORKSPACE
        ========================================================= */}

        <main className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* =======================================================
              PROFILE RAIL
          ======================================================= */}

          <aside
            className="
              h-fit
              rounded-2xl
              border border-[var(--border)]
              bg-[var(--panel)]
              p-5
              shadow-[var(--shadow-sm)]
              animate-[fadeIn_400ms_ease-out]
              lg:sticky lg:top-20
            "
          >
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              {/* Avatar */}

              <div className="relative mb-4">
                <div
                  className="
                    flex h-20 w-20 items-center justify-center
                    overflow-hidden
                    rounded-2xl
                    border border-[var(--border)]
                    bg-[var(--panel-2)]
                    text-2xl font-bold
                    text-[var(--text)]
                    shadow-[var(--shadow-md)]
                  "
                >
                  {form.imageUrl && !imageError ? (
                    <img
                      src={form.imageUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                     <div className="w-[84px] h-[84px] rounded-[18px] border border-[var(--border)] shrink-0 flex items-center justify-center text-[28px] font-[family-name:var(--font-space-grotesk)] font-bold text-[var(--text-dim)] bg-[var(--panel-2)]">
                        {(form.name || session?.user?.name || "U").charAt(0).toUpperCase()}
                      </div>
                  )}
                </div>

                <span
                  className="
                    absolute -bottom-1.5 -right-1.5
                    flex h-5 w-5 items-center justify-center
                    rounded-full
                    border-2 border-[var(--panel)]
                    bg-[var(--success)]
                  "
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
              </div>

              <h2 className="text-base font-bold">
                {form.name || session?.user?.name || "Your Name"}
              </h2>

              <p className="mt-1 max-w-full truncate text-xs text-[var(--text-faint)]">
                {session?.user?.email || "email@example.com"}
              </p>

              <div className="my-5 h-px w-full bg-[var(--border-soft)]" />

              <div className="w-full space-y-3 text-left">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-faint)]">
                    Profile status
                  </p>

                  <p className="mt-1 text-xs font-medium text-[var(--text-dim)]">
                    Keep your information up to date
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-faint)]">
                    Platforms
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        connectState.leetcode.value
                          ? "bg-[var(--lc)]"
                          : "bg-[var(--border)]"
                      }`}
                    />

                    <span className="text-xs text-[var(--text-dim)]">
                      LeetCode
                    </span>

                    <span className="ml-auto text-[10px] text-[var(--text-faint)]">
                      {connectState.leetcode.value ? "Connected" : "Not set"}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        connectState.codeforces.value
                          ? "bg-[var(--cf)]"
                          : "bg-[var(--border)]"
                      }`}
                    />

                    <span className="text-xs text-[var(--text-dim)]">
                      Codeforces
                    </span>

                    <span className="ml-auto text-[10px] text-[var(--text-faint)]">
                      {connectState.codeforces.value ? "Connected" : "Not set"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--panel-2)] p-3">
                <p className="text-[11px] leading-relaxed text-[var(--text-faint)]">
                  Your profile information is visible to other users when they
                  view your profile.
                </p>
              </div>
            </div>
          </aside>

          {/* =======================================================
              EDITING AREA
          ======================================================= */}

          <section className="min-w-0 space-y-5">
            {/* PERSONAL DETAILS */}

            <Section
              eyebrow="O(1)"
              title="Personal details"
              description="Tell people a little about yourself."
              delay="100ms"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Name"
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="sm:col-span-2"
                />

                <Input
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="India"
                />

                <Input
                  label="Graduation year"
                  type="number"
                  name="yearOfGraduation"
                  value={form.yearOfGraduation}
                  onChange={handleChange}
                  placeholder="2026"
                />

                <Input
                  label="College / University"
                  required
                  name="college"
                  value={form.college}
                  onChange={handleChange}
                  placeholder="Your college or university"
                  className="sm:col-span-2"
                />

                <Input
                  label="Degree"
                  required
                  name="degree"
                  value={form.degree}
                  onChange={handleChange}
                  placeholder="B.Tech"
                />

                <Input
                  label="Branch"
                  required
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  placeholder="Computer Engineering"
                />
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <Label text="About" />

                  <span
                    className={`font-mono text-[10px] ${
                      form.bio.length >= 180
                        ? "text-[var(--warning)]"
                        : "text-[var(--text-faint)]"
                    }`}
                  >
                    {form.bio.length}/200
                  </span>
                </div>

                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Write a short introduction..."
                  className="
                    w-full resize-none rounded-xl
                    border border-[var(--border)]
                    bg-[var(--panel-2)]
                    px-3.5 py-3
                    text-sm text-[var(--text)]
                    placeholder:text-[var(--text-faint)]
                    outline-none
                    shadow-[var(--shadow-sm)]
                    transition-all duration-150 ease-out
                    hover:border-[var(--text-faint)]
                    focus:border-[var(--timeline-accent)]
                    focus:shadow-[var(--shadow-md)]
                  "
                />
              </div>
            </Section>

            {/* CONNECTED ACCOUNTS */}

            <Section
              eyebrow="O(2)"
              title="Connected accounts"
              description="Connect your competitive programming profiles."
              delay="160ms"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <PlatformCard
                  type="leetcode"
                  value={connectState.leetcode.value}
                  loading={connectState.leetcode.loading}
                  disconnecting={connectState.leetcode.disconnecting}
                  connected={isPlatformConnected("leetcode")}
                  error={connectState.leetcode.error}
                  onChange={(value) => setPlatformValue("leetcode", value)}
                  onConnect={() => runConnect("leetcode")}
                  onDisconnect={() => runDisconnect("leetcode")}
                />

                <PlatformCard
                  type="codeforces"
                  value={connectState.codeforces.value}
                  loading={connectState.codeforces.loading}
                  disconnecting={connectState.codeforces.disconnecting}
                  connected={isPlatformConnected("codeforces")}
                  error={connectState.codeforces.error}
                  onChange={(value) => setPlatformValue("codeforces", value)}
                  onConnect={() => runConnect("codeforces")}
                  onDisconnect={() => runDisconnect("codeforces")}
                />
              </div>
            </Section>

            {/* SOCIAL PRESENCE */}

            <Section
              eyebrow="O(3)"
              title="Social presence"
              description="Add links where people can find you."
              delay="220ms"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Instagram"
                  name="instagram"
                  value={form.instagram}
                  onChange={handleChange}
                  placeholder="Instagram URL"
                />

                <Input
                  label="LinkedIn"
                  name="linkedin"
                  value={form.linkedin}
                  onChange={handleChange}
                  placeholder="LinkedIn URL"
                />

                <Input
                  label="GitHub"
                  name="github"
                  value={form.github}
                  onChange={handleChange}
                  placeholder="GitHub URL"
                />

                <Input
                  label="Twitter"
                  name="twitter"
                  value={form.twitter}
                  onChange={handleChange}
                  placeholder="Twitter URL"
                />
              </div>
            </Section>

            {/* SAVE AREA */}

            <div
              className="
                flex flex-col-reverse gap-3
                border-t border-[var(--border)]
                pt-5
                sm:flex-row sm:items-center sm:justify-between
                animate-[fadeIn_500ms_ease-out]
              "
            >
              <p className="text-xs text-[var(--text-faint)]">
                Make sure your information is correct before saving.
              </p>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-lg
                  bg-[var(--btn-primary-bg)]
                  px-5 py-2.5
                  text-sm font-semibold
                  text-[var(--btn-primary-text)]
                  shadow-[var(--shadow-sm)]

                  transition-all duration-150 ease-out

                  hover:-translate-y-0.5
                  hover:bg-[var(--timeline-accent)]
                  hover:border-[var(--timeline-accent)]
                  hover:text-white
                  hover:shadow-[var(--shadow-md)]

                  active:translate-y-0
                  active:bg-[var(--timeline-accent)]
                  active:border-[var(--timeline-accent)]
                  active:text-white
                  active:shadow-[inset_0_1px_3px_rgba(20,19,17,0.15)]

                  disabled:cursor-not-allowed
                  disabled:bg-[var(--panel-2)]
                  disabled:text-[var(--text-faint)]
                  disabled:shadow-none
                  disabled:hover:translate-y-0
                  disabled:hover:bg-[var(--panel-2)]

                  cursor-pointer
                "
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />

                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 0 0 12h4z"
                      />
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    Save changes
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

/* ================================================================
   SECTION
================================================================ */

function Section({
  eyebrow,
  title,
  description,
  children,
  delay,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  delay: string;
}) {
  return (
    <section
      style={{ animationDelay: delay }}
      className="
        rounded-2xl
        border border-[var(--border)]
        bg-[var(--panel)]
        p-5
        shadow-[var(--shadow-sm)]
        animate-[fadeIn_450ms_ease-out_both]
        sm:p-6
      "
    >
      <div className="mb-5 flex items-start gap-3">
        <span
          className="
            flex p-1 shrink-0 items-center justify-center
            rounded-md
            bg-[var(--panel-2)]
            font-mono text-[9px] font-bold
            text-[var(--text-faint)]
            border border-[var(--border)]
          "
        >
          {eyebrow}
        </span>

        <div>
          <h2 className="text-sm font-bold tracking-tight text-[var(--text)]">
            {title}
          </h2>

          <p className="mt-0.5 text-xs text-[var(--text-faint)]">
            {description}
          </p>
        </div>
      </div>

      <div>{children}</div>
    </section>
  );
}

/* ================================================================
   INPUT
================================================================ */

function Input({
  label,
  required,
  className = "",
  ...props
}: {
  label: string;
  required?: boolean;
  className?: string;
  [key: string]: any;
}) {
  return (
    <div className={className}>
      <Label text={label} required={required} />

      <input
        {...props}
        className="
          w-full
          rounded-lg
          border border-[var(--border)]
          bg-[var(--panel-2)]
          px-3.5 py-2.5
          text-sm
          text-[var(--text)]
          placeholder:text-[var(--text-faint)]
          outline-none
          shadow-[var(--shadow-sm)]
          transition-all duration-150 ease-out

          hover:border-[var(--text-faint)]

          focus:border-[var(--timeline-accent)]
          focus:shadow-[var(--shadow-md)]
        "
      />
    </div>
  );
}

/* ================================================================
   LABEL
================================================================ */

function Label({ text, required }: { text: string; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-[11px] font-semibold text-[var(--text-dim)]">
      {text}

      {required && (
        <span className="ml-1 text-[var(--timeline-accent)]">*</span>
      )}
    </label>
  );
}

/* ================================================================
   PLATFORM CARD
================================================================ */

function PlatformCard({
  type,
  value,
  loading,
  disconnecting,
  connected,
  error,
  onChange,
  onConnect,
  onDisconnect,
}: {
  type: Platform;
  value: string;
  loading: boolean;
  disconnecting: boolean;
  connected: boolean;
  error: string | null;
  onChange: (value: string) => void;
  onConnect: () => void;
  onDisconnect: () => Promise<boolean>;
}) {
  const isLeetcode = type === "leetcode";

  const [confirmingDisconnect, setConfirmingDisconnect] = useState(false);

  const handleChange = (next: string) => {
    setConfirmingDisconnect(false);
    onChange(next);
  };

  const handleDisconnect = async () => {
    const ok = await onDisconnect();

    if (ok) {
      setConfirmingDisconnect(false);
    }
  };

  return (
    <div
      className={`
        group
        rounded-xl
        border border-[var(--border)]
        bg-[var(--panel-2)]
        p-4
        shadow-[var(--shadow-sm)]
        transition-all duration-200 ease-out

        ${isLeetcode ? "hover:border-[var(--lc)]" : "hover:border-[var(--cf)]"}

        hover:shadow-[var(--shadow-md)]
      `}
    >
      <ConnectPlatformField
        platform={type}
        value={value}
        loading={loading}
        connected={connected}
        error={error}
        onChange={handleChange}
        onConnect={onConnect}
      />

      {connected && (
        <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-soft)] pt-3">
          {confirmingDisconnect ? (
            <>
              {/* Confirm disconnect */}

              <button
                type="button"
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="
                  inline-flex
                  shrink-0
                  min-w-[125px]
                  items-center
                  justify-center
                  gap-1.5
                  rounded-lg
                  border border-[var(--danger)]
                  bg-[var(--danger)]
                  px-3
                  py-1
                  text-xs
                  font-semibold
                  text-white
                  cursor-pointer
                  transition-all duration-150 ease-out

                  hover:shadow-[var(--shadow-md)]

                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  disabled:shadow-none
                "
              >
                {disconnecting ? (
                  <>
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

                    <span>Disconnecting...</span>
                  </>
                ) : (
                  "Confirm disconnect"
                )}
              </button>

              {/* Cancel */}

              <button
                type="button"
                onClick={() => setConfirmingDisconnect(false)}
                disabled={disconnecting}
                className="
                  shrink-0
                  rounded-lg
                  border border-[var(--border)]
                  bg-[var(--panel)]
                  px-3
                  py-1
                  text-xs
                  font-semibold
                  text-[var(--text-dim)]
                  cursor-pointer
                  transition-all duration-150 ease-out

                  hover:border-[var(--text-faint)]
                  hover:text-[var(--text)]

                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                Cancel
              </button>

              <span className="text-[10px] text-[var(--text-faint)]">
                Deletes the {isLeetcode ? "username" : "handle"} and all synced
                data
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDisconnect(true)}
              disabled={loading || disconnecting}
              className="
                shrink-0
                rounded-lg
                border border-[var(--border)]
                bg-[var(--panel)]
                px-3
                py-1
                text-xs
                font-semibold
                text-[var(--danger)]
                cursor-pointer
                transition-all duration-150 ease-out

                hover:border-[var(--danger)]

                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              Disconnect
            </button>
          )}
        </div>
      )}
    </div>
  );
}
