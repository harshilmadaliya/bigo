"use server";

import { db } from "@/db";
import { refreshLogs } from "@/db/schema";
import axios from "axios";
import { eq } from "drizzle-orm";

const COOLDOWN = 30 * 1000; // 30 sec

export async function getLastRefresh(userEmail: string) {
  //   const email = await getUserEmail();

  const data = await db
    .select()
    .from(refreshLogs)
    .where(eq(refreshLogs.userEmail, userEmail))
    .limit(1);

  return data[0]?.lastRefresh ?? null;
}

export async function triggerRefresh(
  userEmail: string,
  leetcodeProfile: string,
  codeforcesProfile: string,
  cooldownTime: number,
) {
  //   const email = await getUserEmail();

  try {
    const existing = await db
      .select()
      .from(refreshLogs)
      .where(eq(refreshLogs.userEmail, userEmail))
      .limit(1);

    const now = Date.now();

    if (existing.length > 0) {
      const last = new Date(existing[0].lastRefresh as Date).getTime();

      // 🚫 cooldown check (IMPORTANT)
      if (now - last < cooldownTime) {
        return {
          success: false,
          remaining: cooldownTime - (now - last),
        };
      }

      // console.log("till All right");
      // console.log("LeetCode Profile in refresh : " + leetcodeProfile)

      // Add FetchPlateform Data api
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email: userEmail,
          platform: "leetcode",
          handle: leetcodeProfile,
        },
      );
      const res2 = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
        {
          email: userEmail,
          platform: "codeforces",
          handle: codeforcesProfile,
        },
      );

      await db
        .update(refreshLogs)
        .set({ lastRefresh: new Date() })
        .where(eq(refreshLogs.userEmail, userEmail));
    } else {
      await db.insert(refreshLogs).values({
        userEmail: userEmail,
        lastRefresh: new Date(),
      });
    }

    return { success: true };
  } catch (error) {
    console.log("Error in Trigger function : " + error);
  }
}
