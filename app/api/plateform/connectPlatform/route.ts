import { fetchPlatformData } from "@/actions/fetchers";
import { syncCodeforcesData } from "@/lib/sync/codeforces";
import { getOrCreateProfile, saveSnapshot } from "@/lib/sync/common";
import { syncLeetCodeData } from "@/lib/sync/leetcode";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const { email, platform, handle } = await req.json();

    // // console.log("API Called")
    // // return;

    // console.log("Email :: "+email)
    // console.log("LeetCode Profile in connectPlatform API : " + handle)
    // console.log("Platform in connectPlatform API : " + handle)


    if (!handle) {
      return NextResponse.json(
        { error: "Enter Plateform User" },
        { status: 400 },
      );
    }

    // Step 0.) -- Add user PlatForm Profile Details
    // platform: text("platform"), // leetcode, codeforces
    // handle: text("handle"),
    // email: text("email"),

    // isVerified: boolean("is_verified"),
    // lastUpdatedAt: bigint("last_updated_at", { mode: "number" }),
    // console.log("Hellooooo");
    const profile = await getOrCreateProfile(email, platform, handle);

    // Step 1.)  -- Fetch Data From PlateForm , Set Done From For LeetCode
    const data = await fetchPlatformData(platform, handle);
    // console.log(data);

    // Step 2.)  -- Add into Databasee In different different Tables(Sync)
    // await syncPlatformData(profileId, data); -- set Up done For CodeForces
    if (platform == "leetcode") {
      await syncLeetCodeData(profile.id, data as any);
    }
    if (platform == "codeforces") {
      await syncCodeforcesData(profile.id, data as any);
    }

    //Save SnapShot
    await saveSnapshot(profile.id , data)

    return NextResponse.json({ data: data, success: true });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false, message: error });
  }
}
