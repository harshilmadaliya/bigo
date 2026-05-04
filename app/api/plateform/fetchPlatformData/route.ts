// import { getCodeForcesProblems, getUserSubmissions } from "@/utils/cache";
import { db } from "@/db/index";
import { NextRequest, NextResponse } from "next/server";

// let submissionsData = null as any;

export async function POST(req: NextRequest, res: NextResponse) {
  const body = await req.json();

  const { userId } = body;

  try {
    
     // 1. Get user
  const user = await db.query.registeredUsers.findFirst({
    where: (table, { eq }) => eq(table.userId, userId),
  });

    if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

    
    // 2. Get profiles WITH snapshot
  const profiles = await db.query.platformProfiles.findMany({
    where: (table, { eq }) => eq(table.userEmail, user.email),
    with: {
      snapshot: true, // 🔥 only this needed
    },
  });

  // 3. Convert snapshots
  const result = {
    leetcode: null,
    codeforces: null,
  };

  for (const p of profiles) {
    const parsed = p.snapshot ? JSON.parse(p.snapshot.data) : null;

    if (p.platform === "leetcode") {
      result.leetcode = parsed;
    }

    if (p.platform === "codeforces") {
      result.codeforces = parsed;
    }
  }
  
    return NextResponse.json(
      { message: "All ok", userData: {userId , ...result}},
      { status: 200 },
    );
  } catch (error: any) {
    console.log(error.message)
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
