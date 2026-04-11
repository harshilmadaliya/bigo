"use client";
import axios from "axios";
import { useSession } from "next-auth/react";
import React, { useState } from "react";

const page = () => {
  const { data: session, status } = useSession();
    const [leetcodeUrl, setLeetcodeUrl] = useState("");
  const [cfUrl, setCfUrl] = useState("");
  const [loading, setLoading] = useState(false);
  // Login must
  if (status == "loading") {
    return <div>Loding...</div>;
  }

  if(status == 'unauthenticated'){
    return <div>log in first buddy...</div>
  }



  const handleConnect = async () => {
    setLoading(true);

    if (leetcodeUrl) {
      const res = await axios.post("/api/plateform/connectPlatform", {
        email : 'harshilg8460@gmail.com',
        platform: "leetcode",
        handle: "harshil8460",
      });

      console.log(res)
    }

    if (cfUrl) {
      await axios.post("/api/plateform/connectPlatform", {
        email :  'harshilg8460@gmail.com',
        platform: "codeforces",
        handle: "Harshil_Madaliya",
      });
    }

    setLoading(false);
    alert("Platforms connected!");
  };
  return (
    <>
      <div>
        Hellooo
        <div>connect With Platforms</div>
        <div>
          <div className="space-y-4">
            <input
              placeholder="LeetCode URL"
              className="border p-2 w-full"
              value={leetcodeUrl}
              onChange={(e) => setLeetcodeUrl(e.target.value)}
            />

            <input
              placeholder="Codeforces URL"
              className="border p-2 w-full"
              value={cfUrl}
              onChange={(e) => setCfUrl(e.target.value)}
            />

            <button
              onClick={handleConnect}
              className="bg-blue-500 text-white px-4 py-2"
              disabled={loading}
            >
              {loading ? "Connecting..." : "Connect"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default page;