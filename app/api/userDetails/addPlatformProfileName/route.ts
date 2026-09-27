import { authOpctions } from "@/lib/auth";
import { db } from "@/db";
import { userDetails } from "@/db/schema";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

// Persists a platform handle to user_details as soon as a connect succeeds, so
// the user never has to press "Save Changes" for it to stick.
//
// This is an UPSERT on purpose. It used to be a bare UPDATE, which silently
// matched zero rows for any user who had never pressed "Save Changes" (that
// button is the only thing that used to create the user_details row) and still
// answered 200 — so the handle was quietly lost while living on in
// platform_profiles. .returning() lets us assert a row actually landed.
//
// Only the connected platform's column is written. Saving both would clobber a
// previously connected handle on the sibling platform, and it would persist
// handles the user merely typed without ever connecting.
export async function POST(req: NextRequest) {
  try {
    // Never trust an email from the request body — derive it from the session so
    // a caller cannot write to somebody else's row.
    const session = await getServerSession(authOpctions);
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { platform, handle } = await req.json();

    if (platform !== "leetcode" && platform !== "codeforces") {
      return NextResponse.json({ error: "Unknown platform" }, { status: 400 });
    }

    const trimmed = typeof handle === "string" ? handle.trim() : "";

    if (!trimmed) {
      return NextResponse.json(
        { error: "Enter Plateform User" },
        { status: 400 },
      );
    }

    const patch =
      platform === "leetcode"
        ? { leetcodeProfile: trimmed }
        : { codeforcesProfile: trimmed };

    const rows = await db
      .insert(userDetails)
      .values({ email, ...patch })
      .onConflictDoUpdate({
        target: userDetails.email,
        set: patch,
      })
      .returning({ email: userDetails.email });

    if (!rows.length) {
      return NextResponse.json(
        { error: "Failed to save platform handle" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { success: true, platform, handle: trimmed },
      { status: 200 },
    );
  } catch (error) {
    console.error("Upadte Platform Profile name ERROR:", error);

    // user_details.email is an FK to registered_users.email. A user who reaches
    // here without a registered_users row (UserIdGuard normally forces the
    // userId modal first) trips the constraint, so surface the message rather
    // than an opaque 500.
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
