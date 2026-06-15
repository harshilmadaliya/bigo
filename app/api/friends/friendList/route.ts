// GET
import { db } from "@/db";
import { friendships, registeredUsers } from "@/db/schema";
import { and, eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // const { searchParams } = new URL(req.url);
  try {
    
  
  const email = await req.json();

  if (!email) {
    return Response.json({ error: "Missing email" }, { status: 400 });
  }

  const friends = await db
    .select({
      id: friendships.id,
      requester: friendships.requesterEmail,
      receiver: friendships.receiverEmail,
      userId: registeredUsers.userId,
      name: registeredUsers.name,
      image: registeredUsers.imageUrl,
    })
    .from(friendships)
    .leftJoin(
      registeredUsers,
      or(
        eq(friendships.requesterEmail, registeredUsers.email),
        eq(friendships.receiverEmail, registeredUsers.email)
      )
    )
    .where(
      and(
        or(
          eq(friendships.requesterEmail, email),
          eq(friendships.receiverEmail, email)
        ),
        eq(friendships.status, "accepted")
      )
    );

  return NextResponse.json({ friends });
  } catch (error) {
    return NextResponse.json({ error : "Error in Get full friend" } , {status : 500});
  }
}


// ⚠️ IMPORTANT FIX (VERY IMPORTANT)

// The above join can return yourself also

// 👉 So fix in frontend OR filter:

// const cleanFriends = friends.map((f) => {
//   return f.requester === email
//     ? { email: f.receiver, name: f.name }
//     : { email: f.requester, name: f.name };
// });
