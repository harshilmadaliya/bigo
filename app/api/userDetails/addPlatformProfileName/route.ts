import { db } from "@/db";
import { userDetails } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const body = await req.json();
    const { leetcodeProfile, codeforcesProfile, platform, email } = body;

    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (platform == "leetcode") {
      await db
        .update(userDetails)
        .set({ leetcodeProfile: leetcodeProfile })
        .where(eq(userDetails.email, email));
    }

    if (platform == "codeforces") {
      await db
        .update(userDetails)
        .set({ codeforcesProfile: codeforcesProfile })
        .where(eq(userDetails.email, email));
    }
    return NextResponse.json({ message: "Pofile Name added" }, { status: 200 });
  } catch (error) {
    console.error("Upadte Platform Profile name ERROR:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
