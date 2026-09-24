import ContestTracker from "@/components/Contesttracker";
import axios from "axios";
import React from "react";

type ContestType = {
  platform: "leetcode" | "codeforces";
  name: string;
  startTime: number;
  duration: number;
  url: string;
};

const Page = async () => {
  const res = await axios.get("http://localhost:3000/api/contests");
  const myContests = res.data.data;

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* <div className="mb-8 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold">Contest Calendar</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track upcoming and past coding contests from LeetCode & Codeforces
          </p>
        </div> */}
        <ContestTracker contests={myContests as ContestType[]} />
      </div>
    </div>
  );
};

export default Page;
