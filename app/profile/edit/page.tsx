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
  const [connectingLoading, setConnectingLoading] = useState(false);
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
        setCodeforcesProfile(data.codeforcesProfile || "" );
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

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (name === "bio" && value.length > 200) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const connectLeetcode = async (email: string) => {
    setConnectingLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        { leetcodeProfile, codeforcesProfile, platform: "leetcode", email }
      );
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        { email, platform: "leetcode", handle: leetcodeProfile }
      );
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoading(false);
    }
  };

  const connectCodeforces = async (email: string) => {
    setConnectingLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        { leetcodeProfile, codeforcesProfile, platform: "codeforces", email }
      );
      await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        { email, platform: "codeforces", handle: codeforcesProfile }
      );
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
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
    <div className="min-h-screen py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 space-y-8">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold">Edit Profile</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Update your personal information and coding profiles
          </p>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
              {session?.user?.name?.charAt(0) || "U"}
            </div>
            <div>
              <p className="font-medium">{session?.user?.name || "User"}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{session?.user?.email}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-semibold">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name *" name="name" value={form.name} onChange={handleChange} />
            <Input label="Country" name="country" value={form.country} onChange={handleChange} />
            <Input label="College / University *" name="college" value={form.college} onChange={handleChange} />
            <Input label="Degree *" name="degree" value={form.degree} onChange={handleChange} />
            <Input label="Branch *" name="branch" value={form.branch} onChange={handleChange} />
            <Input label="Year of Graduation *" type="number" name="yearOfGraduation" value={form.yearOfGraduation} onChange={handleChange} />
          </div>
          <div>
            <Label text="Bio (max 200 chars)" />
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 resize-none"
            />
            <p className="text-xs text-zinc-400 mt-1 text-right">{form.bio?.length}/200</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-semibold">Social Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Instagram" name="instagram" value={form.instagram} onChange={handleChange} placeholder="Instagram URL" />
            <Input label="LinkedIn" name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="LinkedIn URL" />
            <Input label="GitHub" name="github" value={form.github} onChange={handleChange} placeholder="GitHub URL" />
            <Input label="Twitter" name="twitter" value={form.twitter} onChange={handleChange} placeholder="Twitter URL" />
            <Input label="Image URL" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="Profile image URL" />
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-semibold">Connect Platforms</h2>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Label text="LeetCode Username" />
                <input
                  name="leetcode"
                  value={leetcodeProfile || ""}
                  onChange={(e) => setLeetcodeProfile(e.target.value)}
                  placeholder="LeetCode username"
                  className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                />
              </div>
              <button
                onClick={() => connectLeetcode(session?.user?.email as string)}
                disabled={connectingLoading || !leetcodeProfile}
                className="sm:mt-6 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {connectingLoading ? "Connecting..." : "Connect"}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Label text="Codeforces Handle" />
                <input
                  name="codeforces"
                  value={codeforcesProfile}
                  onChange={(e) => setCodeforcesProfile(e.target.value)}
                  placeholder="Codeforces handle"
                  className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                />
              </div>
              <button
                onClick={() => connectCodeforces(session?.user?.email as string)}
                disabled={connectingLoading || !codeforcesProfile}
                className="sm:mt-6 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {connectingLoading ? "Connecting..." : "Connect"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div>
      <Label text={label} />
      <input
        {...props}
        className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
      />
    </div>
  );
}

function Label({ text }: { text: string }) {
  return <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">{text}</label>;
}
