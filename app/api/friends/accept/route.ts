// POST
import { db } from "@/db";
import { friendships } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const { requestId } = await req.json();

  if (!requestId) {
    return Response.json({ error: "Missing requestId" }, { status: 400 });
  }

  await db
    .update(friendships)
    .set({ status: "accepted" })
    .where(eq(friendships.id, requestId));

  return Response.json({ message: "Friend request accepted" });
}
