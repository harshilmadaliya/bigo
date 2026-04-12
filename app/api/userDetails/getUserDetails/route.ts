// app/api/user/me/route.ts

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { userDetails } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest, res: NextResponse) {
    const body = await req.json();
    const { email } = body;
  try {

    const {session} = body
    //const session = await getServerSession();

    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db
      .select()
      .from(userDetails)
      .where(eq(userDetails.email, email))
      .limit(1);

    return NextResponse.json({
      data: user[0] || null,
    });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}