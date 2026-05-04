// GET
import { db } from "@/db";
import { friendships, registeredUsers } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // const { searchParams } = new URL(req.url);
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: "Missing email" }, { status: 400 });
    }

    const requests = await db
      .select({
        id: friendships.id,
        fromEmail: friendships.requesterEmail,
        name: registeredUsers.name,
        image: registeredUsers.imageUrl,
      })
      .from(friendships)
      .leftJoin(
        registeredUsers,
        eq(friendships.requesterEmail, registeredUsers.email),
      )
      .where(
        and(
          eq(friendships.receiverEmail, email),
          eq(friendships.status, "pending"),
        ),
      );

    return NextResponse.json({ requests });
  } catch (error) {
     return NextResponse.json({ message : "Error in Fetching Panding Request" , error : error } , { status : 500});
  }
}
