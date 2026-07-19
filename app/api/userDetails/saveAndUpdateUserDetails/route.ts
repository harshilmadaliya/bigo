// import { getCodeForcesProblems, getUserSubmissions } from "@/utils/cache";
import { db } from "@/db/index";
import { userDetails } from "@/db/schema";
import { userDetailsVelidator } from "@/lib/validators/userDetails";
import { NextRequest, NextResponse } from "next/server";

// let submissionsData = null as any;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // ✅ Validate input
    console.log("Bodyyy :: " + body)
    const parsed = userDetailsVelidator.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error },
        { status: 400 },
      );
    }

    const data = parsed.data;
    // const email = data.email;

    const { email } = body;

    // UPSERT (Save + Update)
    await db
      .insert(userDetails)
      .values({
        ...data,
      })
      .onConflictDoUpdate({
        target: userDetails.email,
        set: {
          ...data,
        },
      });

    return NextResponse.json(
      { success: true, message: "User details saved successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("SAVE/UPDATE ERROR:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

