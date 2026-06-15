"use client";

import { UserDetails } from "@/types/UserDetailsType";
import axios from "axios";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export default function page() {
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
  const [leecodeHandle, setLeecodeHandle] = useState("");
  const [codeforcesHandle, setCodeforcesHandle] = useState("");
   

  const [leetcodeProfile, setLeetcodeProfile] = useState("");
  const [codeforcesProfile, setCodeforcesProfile] = useState("");

  const [loading, setLoading] = useState(false);
  const [connectingLoding, setConnectingLoding] = useState(false);
 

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
        setCodeforcesProfile(data.codeforcesProfile);
        setLeetcodeProfile(data.leetcodeProfile);

        // console.log("Data:", data);
      } catch (err) {
        console.error("Fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [status, session]);
   if(status == "loading"){
    return <div>Loding...</div>
  }
  if(status == "unauthenticated"){
      redirect('/login')
    }
  // 🔹 Handle input change
  const handleChange = (e: any) => {
    const { name, value } = e.target;

    if (name === "bio" && value.length > 200) return;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangeLeetcode = (e: any) => {
    setLeetcodeProfile(e.target.value);
  };

  const handleChangeCodeforces = (e: any) => {
    setCodeforcesProfile(e.target.value);
  };

  const connectLeetcode = async (
    email: string,
    plateform: string,
    leetcodeProfile: string,
  ) => {
    // console.log(email, plateform, handle);
    setConnectingLoding(true);

    try {

      // Add User Plateform Profile(Handle) name into DB
      const updateUserPlatformProfileName = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        {
          leetcodeProfile: leetcodeProfile,
          codeforcesProfile: codeforcesProfile,
          platform: plateform,
          email: email,
        },
      );
      // console.log(updateUserPlatformProfileName.data)

      // Connect PlateForm (Add plateForm Data into Our DB)
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email: email,
          platform: plateform,
          handle: leetcodeProfile,
        },
      );
      // console.log(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoding(false);
    }
  };

  const connectCodeforces = async (
    email: string,
    plateform: string,
    codeforcesProfile: string,
  ) => {
    // console.log(plateform)
    setConnectingLoding(true);
    try {

      const updateUserPlatformProfileName = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/userDetails/addPlatformProfileName`,
        {
          leetcodeProfile: leetcodeProfile,
          codeforcesProfile: codeforcesProfile,
          platform: plateform,
          email: email,
        },
      );
      // console.log(updateUserPlatformProfileName.data)


      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email: email,
          platform: plateform,
          handle: codeforcesProfile,
        },
      );
      // console.log(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setConnectingLoding(false);
    }
    // console.log(email , plateform , handle)
  };

  // 🔹 Submit form
  const handleSubmit = async () => {
    try {
      setLoading(true);

      const res = await axios.post(
        "/api/userDetails/saveAndUpdateUserDetails",
        {
          name: form.name,
          bio: form.bio,
          country: form.country,
          college: form.college,
          degree: form.degree,
          branch: form.branch,
          yearOfGraduation: form.yearOfGraduation,
          imageUrl: form.imageUrl,
          instagram: form.instagram,
          linkedin: form.linkedin,
          github: form.github,
          twitter: form.twitter,

          email: session?.user?.email,
        },
      );

      const data = await res.data;

      if (!res.data) {
        alert(data.error || "Something went wrong");
        return;
      }

      // console.log(form.name);

      alert("Profile updated successfully 🚀");
    } catch (error) {
      console.error(error);
      alert("Error updating profile");
    } finally {
      setLoading(false);
    }
  };

  // console.log("Form:: "+form)
  // if (status == "loading") {
  //   return <div>Lodinggg....</div>;
  // }

  return (
    <div className="page px-6 py-10 ">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <h1 className="text-2xl font-semibold">Edit Profile</h1>
        <div>{session?.user?.image}</div>

        {/* Profile Card (NON-EDITABLE) */}
        <div className="card flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
            H
          </div>

          <div className="flex-1">
            <p className="label">User ID</p>
            <p className="font-medium">@karanpatel</p>

            <p className="label mt-2">Email</p>
            <p className="font-medium">karan@iitb.ac.in</p>
          </div>

          <p className="text-xs text-gray-400">Locked</p>
        </div>

        {/* BASIC INFO */}
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold">Basic Information</h2>

          <Input
            label="Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
          />

          <div>
            <Label text="Bio (max 200 chars)" />
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className="input h-24 resize-none border"
            />
            <p className="text-xs text-gray-400 mt-1">{form.bio?.length}/200</p>
          </div>
        </div>

        {/* EDUCATION */}
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold">Educational Details</h2>

          <Input
            label="Country"
            name="country"
            value={form.country}
            onChange={handleChange}
          />
          <Input
            label="School / College / University *"
            name="college"
            value={form.college}
            onChange={handleChange}
          />
          <Input
            label="Degree *"
            name="degree"
            value={form.degree}
            onChange={handleChange}
          />
          <Input
            label="Branch *"
            name="branch"
            value={form.branch}
            onChange={handleChange}
          />

          <Input
            label="Year of Graduation *"
            type="number"
            name="yearOfGraduation"
            value={form.yearOfGraduation}
            onChange={handleChange}
          />
          <Input
            label="image *"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
          />

          <Input
            label="instagram *"
            name="instagram"
            value={form.instagram}
            onChange={handleChange}
          />
          <Input
            label="linkedin *"
            name="linkedin"
            value={form.linkedin}
            onChange={handleChange}
          />
          <Input
            label="github *"
            name="github"
            value={form.github}
            onChange={handleChange}
          />
          <Input
            label="twitter *"
            name="twitter"
            value={form.twitter}
            onChange={handleChange}
          />
        </div>

        {/* PLATFORM LINKS */}
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold">Connect Platforms</h2>
          <div className="flex">
            <Input
              label="LeetCode Profile Link"
              name="leetcode"
              value={leetcodeProfile || "Noting Broooo"}
              onChange={handleChangeLeetcode}
              placeholder="LeetCode Username"
            />
            <button
              onClick={() =>
                connectLeetcode(
                  session?.user?.email as string,
                  "leetcode",
                  leetcodeProfile as string,
                )
              }
            >
              Connect Leetcode
            </button>
          </div>

          <div className="flex">
            <Input
              label="Codeforces Profile Link"
              name="codeforces"
              value={codeforcesProfile || "Nothing Broo"}
              onChange={handleChangeCodeforces}
              placeholder="Code Forces username"
            />
            <button
              onClick={() =>
                connectCodeforces(
                  session?.user?.email as string,
                  "codeforces",
                  codeforcesProfile as string,
                )
              }
            >
              Connect Leetcode
            </button>
          </div>
        </div>

        {/* BUTTON */}
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="button-primary disabled:opacity-50"
          >
            {loading ? <p>"Saving..." </p> : <p>"Save Changes"</p>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

function Input({ label, ...props }: any) {
  return (
    <div>
      <Label text={label} />
      <input {...props} className="input border" />
    </div>
  );
}

function Label({ text }: { text: string }) {
  return <label className="label">{text}</label>;
}
