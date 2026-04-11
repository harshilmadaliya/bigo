import { db } from "@/db";
import { platformProfiles, platformSnapshots } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getOrCreateProfile(
  userEmail: string,
  platform: string,
  handle: string,
) {
  const [profile] = await db
    .insert(platformProfiles)
    .values({
      userEmail,
      platform,
      handle,
      lastUpdatedAt: Date.now(),
    })
    .onConflictDoUpdate({
      target: [platformProfiles.userEmail, platformProfiles.platform],
      set: {
        handle,
        lastUpdatedAt: Date.now(),
      },
    })
    .returning();

  return profile;
}

export async function getCachedSnapshot(profileId: number) {
  const [snapshot] = await db
    .select()
    .from(platformSnapshots)
    .where(eq(platformSnapshots.profileId, profileId));

  if (!snapshot) return null;

  const isExpired =
    Date.now() - new Date(snapshot.updatedAt!).getTime() > 15 * 60 * 1000;

  if (isExpired) return null;

  return JSON.parse(snapshot.data);
}

export async function saveSnapshot(profileId: number, data: any) {
  await db
    .insert(platformSnapshots)
    .values({
      profileId,
      data: JSON.stringify(data),
    })
    .onConflictDoUpdate({
      target: platformSnapshots.profileId,
      set: {
        data: JSON.stringify(data),
        updatedAt: new Date(),
      },
    });
}
