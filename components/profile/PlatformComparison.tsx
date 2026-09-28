"use client";

import { useState } from "react";
import { UserData } from "@/lib/profile/types";
import type { ConnectPlatformApi } from "@/lib/profile/useConnectPlatform";
import ComparisonCombineTab from "./ComparisonCombineTab";
import PlatformSection from "./PlatformSection";
import ConnectPlatformSlot from "./ConnectPlatformSlot";

interface PlatformComparisonProps {
  data: UserData;
  leetcodeProfile: string;
  codeforcesProfile: string;
  isOwnProfile: boolean;
  connect: ConnectPlatformApi;
}

type Tab = "combine" | "leetcode" | "codeforces";

const TABS: { id: Tab; label: string }[] = [
  { id: "combine", label: "Combine" },
  { id: "leetcode", label: "LeetCode" },
  { id: "codeforces", label: "Codeforces" },
];

const TAB_ACTIVE: Record<Tab, string> = {
  combine: "bg-[var(--btn-primary-bg)] border-[var(--border)] text-[var(--bg)]",
  leetcode: "bg-[var(--lc)] border-[var(--lc)] text-[var(--lc-foreground)]",
  codeforces: "bg-[var(--cf)] border-[var(--cf)] text-[var(--cf-foreground)]",
};

const DOT_ACTIVE: Record<Tab, string> = {
  combine: "bg-[var(--bg)]",
  leetcode: "bg-[var(--lc-foreground)]",
  codeforces: "bg-[var(--cf-foreground)]",
};

export default function PlatformComparison({
  data,
  leetcodeProfile,
  codeforcesProfile,
  isOwnProfile,
  connect,
}: PlatformComparisonProps) {
  const [activeTab, setActiveTab] = useState<Tab>("combine");

  // A handle only exists in user_details once a connect genuinely succeeded, so
  // a non-empty handle is what marks a platform as connected.
  const leetcodeConnected = connect.isConnected("leetcode");
  const codeforcesConnected = connect.isConnected("codeforces");

  return (
    <div>
      <div className="flex items-center gap-2.5 mb-[18px] mt-[52px]">
        <span className="font-mono text-xs text-[var(--text-faint)]">O&#40;2&#41;</span>
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold m-0 text-[var(--text)]">
          Platform comparison
        </h2>
        <div className="flex-1 h-px bg-[var(--border-soft)]" />
      </div>

      <div className="flex gap-2 mb-[22px] max-md:flex-wrap">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`font-mono text-[13px] font-semibold px-[18px] py-2.5 rounded-[9px] border   flex items-center gap-[7px] cursor-pointer transition-[border-color] duration-[180ms] ${
                isActive
                  ? TAB_ACTIVE[tab.id]
                  : `border-[var(--border)] bg-[var(--panel)] text-[var(--text-dim)] ${tab.id === "codeforces" ? "hover:text-[var(--cf)] hover:border-[#3b82f6]": ""} ${tab.id === 'leetcode' ? "hover:text-[var(--lc)] hover:border-[var(--lc)]" : ""} ${tab.id === 'combine' ? "hover:border-[#33373d]" : ""} `
              }`}
            >
              <span
                className={`w-[6px] h-[6px] rounded-full inline-block ${
                  isActive ? DOT_ACTIVE[tab.id] : ` bg-[var(--text-faint)] ${tab.id === 'leetcode' ? "bg-[var(--lc)]" : ""} ${tab.id === "codeforces" ? "bg-[var(--cf)]": ""}`
                }`}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="animate-[fadeIn_0.25s_ease]">
        {activeTab === "combine" && (
          <ComparisonCombineTab
            data={data}
            isOwnProfile={isOwnProfile}
            connect={connect}
          />
        )}
        {activeTab === "leetcode" &&
          (leetcodeConnected ? (
            <>
              <div className="flex items-center gap-2.5 mb-[18px] mt-0">
                <span className="font-mono text-[11px] font-bold px-[9px] py-[3px] rounded-full bg-[var(--lc-dim)] text-[var(--lc)]">
                  &#65312;{leetcodeProfile}
                </span>
                <div className="flex-1 h-px bg-[var(--border-soft)]" />
              </div>
              <PlatformSection
                platform="leetcode"
                data={data.leetcode}
                userId={data.userId}
              />
            </>
          ) : (
            <ConnectPlatformSlot
              platform="leetcode"
              isOwnProfile={isOwnProfile}
              connect={connect}
            />
          ))}
        {activeTab === "codeforces" &&
          (codeforcesConnected ? (
            <>
              <div className="flex items-center gap-2.5 mb-[18px] mt-0">
                <span className="font-mono text-[11px] font-bold px-[9px] py-[3px] rounded-full bg-[var(--cf-dim)] text-[var(--cf)]">
                  &#65312;{codeforcesProfile}
                </span>
                <div className="flex-1 h-px bg-[var(--border-soft)]" />
              </div>
              <PlatformSection
                platform="codeforces"
                data={data.codeforces}
                userId={data.userId}
              />
            </>
          ) : (
            <ConnectPlatformSlot
              platform="codeforces"
              isOwnProfile={isOwnProfile}
              connect={connect}
            />
          ))}
      </div>
    </div>
  );
}
