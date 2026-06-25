import { db } from "@/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { userIds } = body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    return NextResponse.json({ error: "Missing userIds" }, { status: 400 });
  }

  try {
    const userDataMap: Record<string, { leetcode: unknown; codeforces: unknown }> = {};

    for (const userId of userIds) {
      const user = await db.query.registeredUsers.findFirst({
        where: (table, { eq }) => eq(table.userId, userId),
      });

      if (!user) {
        userDataMap[userId] = { leetcode: null, codeforces: null };
        continue;
      }

      const profiles = await db.query.platformProfiles.findMany({
        where: (table, { eq }) => eq(table.userEmail, user.email),
        with: { snapshot: true },
      });

      const result: { leetcode: unknown; codeforces: unknown } = { leetcode: null, codeforces: null };

      for (const p of profiles) {
        const parsed = p.snapshot ? JSON.parse(p.snapshot.data) : null;
        if (p.platform === "leetcode") result.leetcode = parsed;
        if (p.platform === "codeforces") result.codeforces = parsed;
      }

      userDataMap[userId] = result;
    }

    return NextResponse.json({ data: userDataMap }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.log(message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
