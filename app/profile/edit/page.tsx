"use client";

import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { PageSkeleton } from "@/components/LoadingSkeleton";

export default function Page() {
  const { data: session, status } = useSession();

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

  const [leetcodeProfile, setLeetcodeProfile] = useState("");
  const [codeforcesProfile, setCodeforcesProfile] = useState("");

  const [loading, setLoading] = useState(false);
  const [connectingLoadingLeetcode, setConnectingLoadingLeetcode] = useState(false);
  const [connectingLoadingCodeforces, setConnectingLoadingCodeforces] = useState(false);
  const [fetching, setFetching] = useState(true);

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

        setCodeforcesProfile(data.codeforcesProfile || "");
        setLeetcodeProfile(data.leetcodeProfile || "");
      } catch (err) {
        console.error("Fetch error", err);
      } finally {
        setFetching(false);
      }
    };

    fetchUser();
  }, [status, session]);

  if (status === "loading" || fetching) {
    return <PageSkeleton />;
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === "bio" && value.length > 200) return;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const connectLeetcode = async (email: string) => {
    setConnectingLoadingLeetcode(true);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        {
          leetcodeProfile,
          codeforcesProfile,
          platform: "leetcode",
          email,
        }
      );

      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email,
          platform: "leetcode",
          handle: leetcodeProfile,
        }
      );
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoadingLeetcode(false);
    }
  };

  const connectCodeforces = async (email: string) => {
    setConnectingLoadingCodeforces(true);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        {
          leetcodeProfile,
          codeforcesProfile,
          platform: "codeforces",
          email,
        }
      );

      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email,
          platform: "codeforces",
          handle: codeforcesProfile,
        }
      );
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoadingCodeforces(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      console.log(form)
      const res = await axios.post(
        "/api/userDetails/saveAndUpdateUserDetails",
        {
          ...form,
          email: session?.user?.email,
        }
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
              onClick={() => window.history.back()}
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
              aria-label="Go back"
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
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (
                      form.name ||
                      session?.user?.name ||
                      "U"
                    )
                      .charAt(0)
                      .toUpperCase()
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
                        leetcodeProfile
                          ? "bg-[var(--lc)]"
                          : "bg-[var(--border)]"
                      }`}
                    />

                    <span className="text-xs text-[var(--text-dim)]">
                      LeetCode
                    </span>

                    <span className="ml-auto text-[10px] text-[var(--text-faint)]">
                      {leetcodeProfile ? "Connected" : "Not set"}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        codeforcesProfile
                          ? "bg-[var(--cf)]"
                          : "bg-[var(--border)]"
                      }`}
                    />

                    <span className="text-xs text-[var(--text-dim)]">
                      Codeforces
                    </span>

                    <span className="ml-auto text-[10px] text-[var(--text-faint)]">
                      {codeforcesProfile ? "Connected" : "Not set"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--panel-2)] p-3">
                <p className="text-[11px] leading-relaxed text-[var(--text-faint)]">
                  Your profile information is visible to other users when
                  they view your profile.
                </p>
              </div>
            </div>
          </aside>

          {/* =======================================================
              EDITING AREA
          ======================================================= */}

          <section className="min-w-0 space-y-5">

            {/* =====================================================
                PERSONAL DETAILS
            ===================================================== */}

            <Section
              eyebrow="01"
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

              {/* Bio */}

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

            {/* =====================================================
                CONNECTED ACCOUNTS
            ===================================================== */}

            <Section
              eyebrow="02"
              title="Connected accounts"
              description="Connect your competitive programming profiles."
              delay="160ms"
            >
              <div className="grid gap-4 md:grid-cols-2">

                {/* LeetCode */}

                <PlatformCard
                  type="leetcode"
                  value={leetcodeProfile}
                  loading={connectingLoadingLeetcode}
                  onChange={setLeetcodeProfile}
                  onConnect={() =>
                    connectLeetcode(session?.user?.email as string)
                  }
                />

                {/* Codeforces */}

                <PlatformCard
                  type="codeforces"
                  value={codeforcesProfile}
                  loading={connectingLoadingCodeforces}
                  onChange={setCodeforcesProfile}
                  onConnect={() =>
                    connectCodeforces(session?.user?.email as string)
                  }
                />
              </div>
            </Section>

            {/* =====================================================
                SOCIAL PRESENCE
            ===================================================== */}

            <Section
              eyebrow="03"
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

                {/* Image Input : No Need */}
                {/* <Input
                  label="Profile image URL"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="sm:col-span-2"
                /> */}
              </div>
            </Section>

            {/* =====================================================
                SAVE AREA
            ===================================================== */}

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
            flex h-6 w-6 shrink-0 items-center justify-center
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

function Label({
  text,
  required,
}: {
  text: string;
  required?: boolean;
}) {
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
  onChange,
  onConnect,
}: {
  type: "leetcode" | "codeforces";
  value: string;
  loading: boolean;
  onChange: (value: string) => void;
  onConnect: () => void;
}) {
  const isLeetcode = type === "leetcode";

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

        ${
          isLeetcode
            ? "hover:border-[var(--lc)]"
            : "hover:border-[var(--cf)]"
        }

        hover:shadow-[var(--shadow-md)]
      `}
    >
      {/* Platform header */}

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
              {isLeetcode ? "LeetCode" : "Codeforces"}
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
              value
                ? isLeetcode
                  ? "bg-[var(--lc)]"
                  : "bg-[var(--cf)]"
                : "bg-[var(--border)]"
            }
          `}
        />
      </div>

      {/* Input */}

      <div className="mt-4">
        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-[var(--text-faint)]">
          {isLeetcode ? "Username" : "Handle"}
        </label>

        <div className="flex gap-2">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isLeetcode
                ? "LeetCode username"
                : "Codeforces handle"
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
            "
          />

          <button
            onClick={onConnect}
            disabled={loading || !value}
            className={`
              shrink-0
              rounded-lg
              px-3.5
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
            {loading ? "..." : "Connect"}
          </button>
        </div>
      </div>

      {/* Status */}

      <div className="mt-3 flex items-center gap-1.5">
        <span
          className={`
            h-1.5 w-1.5 rounded-full
            ${
              value
                ? isLeetcode
                  ? "bg-[var(--lc)]"
                  : "bg-[var(--cf)]"
                : "bg-[var(--text-faint)]"
            }
          `}
        />

        <span className="text-[10px] text-[var(--text-faint)]">
          {value ? "Handle entered" : "Not connected"}
        </span>
      </div>
    </div>
  );
}