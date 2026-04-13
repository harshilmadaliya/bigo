import ContestTracker from "@/components/Contesttracker";
import axios from "axios";
// import { ContestType } from "@/types/contestsType";
import React from "react";
type ContestType = {
    platform: "leetcode" | "codeforces";
    name: string;
    startTime: number;
    duration: number;
    url: string;
}


const Page = async () => {
  const res = await axios.get("http://localhost:3000/api/contests")
  const myContests = res.data.data
  return <>
    <div>
      <ContestTracker contests={myContests as ContestType[]}/>
    </div>
  </>;
};

export default Page;
