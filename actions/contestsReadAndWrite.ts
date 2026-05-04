import { eq } from "drizzle-orm";
import { db } from "@/db/index";
import { contests, meta } from "@/db/schema";
import { ContestType } from "@/types/ContestsType";

export async function saveContestsToDB(data: ContestType[]) {
  // console.log("Into saveContestsToDB")
  await db.delete(contests);

  await db.insert(contests).values(
    data.map((c) => ({
      id: `${c.platform}-${c.contestCode}`,
      ...c,
      startTime: new Date(c.startTime),
    }))
  );

  await db.insert(meta).values({
    key: "lastUpdated",
    value: new Date().toISOString(),
  }).onConflictDoUpdate({
    target: meta.key,
    set: { value: new Date().toISOString() },
  });
}

export async function getLastUpdated() {
  const res = await db.select().from(meta).where(eq(meta.key, "lastUpdated"));
  return res[0]?.value;
}

export async function getContestsFromDB() {
  // console.log("Into getContestsFromDB")
  return await db.select().from(contests);
}