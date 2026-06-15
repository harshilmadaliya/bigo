// GET /api/users/discover

import { getFriendshipStatus } from "@/actions/friendService";
import { db } from "@/db";
import {
  registeredUsers,
  userDetails,
  friendships,
} from "@/db/schema";

import { eq, ilike, or, and } from "drizzle-orm";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const search = searchParams.get("search") || "";
  const mode = searchParams.get("mode") || "username";
  const currentUser = searchParams.get("currentUser");

  if (!currentUser) {
    return Response.json({ error: "Missing user" }, { status: 400 });
  }

  // 🔥 1. Fetch users
  const users = await db
    .select({
      id : registeredUsers.id,
      email: registeredUsers.email,
      name: registeredUsers.name,
      userId: registeredUsers.userId,
      image: registeredUsers.imageUrl,
      college: userDetails.college,
    })
    .from(registeredUsers)
    .leftJoin(
      userDetails,
      eq(registeredUsers.email, userDetails.email)
    )
    .where(
      mode === "username"
        ? ilike(registeredUsers.userId, `%${search}%`)
        : ilike(userDetails.college, `%${search}%`)
    )
    .limit(20);

  // 🔥 2. Fetch all friendships of current user (ONE QUERY)
  const relations = await db
    .select()
    .from(friendships)
    .where(
      or(
        eq(friendships.requesterEmail, currentUser),
        eq(friendships.receiverEmail, currentUser)
      )
    );

  // 🔥 3. Map relations (O(1) lookup)
  const relationMap = new Map();

  for (const rel of relations) {
    const otherUser =
      rel.requesterEmail === currentUser
        ? rel.receiverEmail
        : rel.requesterEmail;

    relationMap.set(otherUser, rel);
  }

  // 🔥 4. Attach status
  const result = users
    .filter((u) => u.email !== currentUser)
    .map((user) => {
    //   const status =   getFriendshipStatus()
      const rel = relationMap.get(user.email);

      let status = "none";

      if (rel) {
        if (rel.status === "accepted") status = "accepted";
        else if (rel.status === "pending") {
          status =
            rel.requesterEmail === currentUser
              ? "pending_sent"
              : "pending_received";
        }
      }

      return {
        ...user,
        status,
      };
    });

  return Response.json({ users: result });
}
