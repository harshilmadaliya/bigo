"use server";

import { db } from "@/db";
import { refreshLogs } from "@/db/schema";
import axios from "axios";
import { eq, inArray } from "drizzle-orm";

// 🔥 cooldown driven by .env (NEXT_PUBLIC_COOLDOWN_TIME), fallback 30s
const COOLDOWN = Number(process.env.NEXT_PUBLIC_COOLDOWN_TIME) || 30 * 1000;

export async function getLastRefresh(userEmail: string) {
  //   const email = await getUserEmail();

  const data = await db
    .select()
    .from(refreshLogs)
    .where(eq(refreshLogs.userEmail, userEmail))
    .limit(1);

  return data[0]?.lastRefresh ?? null;
}

// 🕒 latest refresh timestamp across multiple users (e.g. room owner + members)
export async function getLatestLastRefresh(userEmails: string[]) {
  if (!userEmails || userEmails.length === 0) return null;

  const rows = await db
    .select()
    .from(refreshLogs)
    .where(inArray(refreshLogs.userEmail, userEmails));

  let latest: Date | null = null;

  for (const row of rows) {
    if (!row.lastRefresh) continue;
    const t = new Date(row.lastRefresh as Date);
    if (!latest || t > latest) latest = t;
  }

  return latest;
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

      // Add FetchPlateform Data api (skip platforms without a handle, same as first-ever refresh)
      if (leetcodeProfile) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          {
            email: userEmail,
            platform: "leetcode",
            handle: leetcodeProfile,
          },
        );
      }

      if (codeforcesProfile) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          {
            email: userEmail,
            platform: "codeforces",
            handle: codeforcesProfile,
          },
        );
      }

      await db
        .update(refreshLogs)
        .set({ lastRefresh: new Date() })
        .where(eq(refreshLogs.userEmail, userEmail));
    } else {
      // 🆕 first ever refresh → actually fetch platform data before logging
      if (leetcodeProfile) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          {
            email: userEmail,
            platform: "leetcode",
            handle: leetcodeProfile,
          },
        );
      }

      if (codeforcesProfile) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          {
            email: userEmail,
            platform: "codeforces",
            handle: codeforcesProfile,
          },
        );
      }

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

export async function triggerBatchRefresh(
  userEmails: string[],
  cooldownTime: number = COOLDOWN
) {
  const results: { email: string; success: boolean; error?: string }[] = [];
  let remaining = 0;

  for (const email of userEmails) {
    try {
      // 🚫 per-user cooldown check (server side, can't be bypassed by client)
      const existing = await db
        .select()
        .from(refreshLogs)
        .where(eq(refreshLogs.userEmail, email))
        .limit(1);

      const last = existing[0]?.lastRefresh
        ? new Date(existing[0].lastRefresh as Date).getTime()
        : null;

      if (last !== null && Date.now() - last < cooldownTime) {
        const left = cooldownTime - (Date.now() - last);
        if (left > remaining) remaining = left;
        results.push({ email, success: false });
        continue;
      }

      const details = await db.query.userDetails.findFirst({
        where: (fields, { eq }) => eq(fields.email, email),
      });

      const lcHandle = details?.leetcodeProfile || "";
      const cfHandle = details?.codeforcesProfile || "";

      if (lcHandle) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          { email, platform: "leetcode", handle: lcHandle },
        );
      }

      if (cfHandle) {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/plateform/connectPlatform`,
          { email, platform: "codeforces", handle: cfHandle },
        );
      }

      if (existing.length > 0) {
        await db
          .update(refreshLogs)
          .set({ lastRefresh: new Date() })
          .where(eq(refreshLogs.userEmail, email));
      } else {
        await db.insert(refreshLogs).values({
          userEmail: email,
          lastRefresh: new Date(),
        });
      }

      results.push({ email, success: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.log(`Error refreshing ${email}: ${message}`);
      results.push({ email, success: false, error: message });
    }
  }

  return { results, remaining };
}
