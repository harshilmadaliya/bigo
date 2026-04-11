import { db } from "@/db/index";
import { registeredUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
// import { URL } from "url";

export async function GET(req: NextRequest, res: NextResponse) {
  const url = new URL(req.url);
  const userInputId = url.searchParams.get("userId");

  if (!userInputId) {
    return NextResponse.json({ available: false });
  }

  const existing = await db
    .select()
    .from(registeredUsers)
    .where(eq(registeredUsers.userId, userInputId));

  return NextResponse.json({
    available: existing.length === 0,
  });
}
