import { authOpctions } from "@/lib/auth";
import { db } from "@/db";
import { platformProfiles, userDetails } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

// Undoes a connect: drops the handle from user_details and deletes the
// platform's synced data. The mirror image of addPlatformProfileName, and it
// takes the same precaution of never trusting an email from the request body —
// deriving it from the session means a caller can only ever disconnect
// themselves, never a third party.
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOpctions);
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { platform } = await req.json();

    if (platform !== "leetcode" && platform !== "codeforces") {
      return NextResponse.json({ error: "Unknown platform" }, { status: 400 });
    }

    // Only the disconnected platform's column is cleared. Touching both would wipe
    // the sibling platform's handle as a side effect of disconnecting one.
    const clearHandle =
      platform === "leetcode"
        ? { leetcodeProfile: null }
        : { codeforcesProfile: null };

    // Every FK on platform_profiles.id is ON DELETE CASCADE (verified against the
    // live schema), so deleting the profile row takes platform_snapshots and the
    // nine stats tables with it. Relying on the constraint rather than listing
    // those tables here keeps the schema the single source of truth — a new child
    // table is covered automatically, whereas a hand-written list would silently
    // miss it.
    //
    // The two writes are batched because the neon-http driver has no interactive
    // transactions (db.transaction() throws on it) but db.batch() maps to a
    // single Postgres transaction. Unbatched, a failure between the two would
    // leave a profile with no data but a handle still in user_details, so it
    // would render as connected and keep trying to refresh a platform that is
    // gone.
    //
    // A user who never pressed "Save Changes" has no user_details row at all, so
    // the update matching zero rows is the correct outcome here rather than an
    // error — hence no upsert, unlike the connect path.
    await db.batch([
      db
        .update(userDetails)
        .set(clearHandle)
        .where(eq(userDetails.email, email))
        .returning({ email: userDetails.email }),
      db
        .delete(platformProfiles)
        .where(
          and(
            eq(platformProfiles.userEmail, email),
            eq(platformProfiles.platform, platform),
          ),
        )
        .returning({ id: platformProfiles.id }),
    ]);

    return NextResponse.json({ success: true, platform }, { status: 200 });
  } catch (error) {
    console.error("Disconnect Platform ERROR:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
