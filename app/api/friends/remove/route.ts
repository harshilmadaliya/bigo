// DELETE
import { db } from "@/db";
import { friendships } from "@/db/schema";
import { and, or, eq } from "drizzle-orm";

export async function DELETE(req: Request) {
  const { userEmail, friendEmail } = await req.json();

  if (!userEmail || !friendEmail) {
    return Response.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (userEmail === friendEmail) {
    return Response.json(
      { error: "Invalid operation" },
      { status: 400 }
    );
  }

  // ❗ Delete friendship in both directions
  const deleted = await db
    .delete(friendships)
    .where(
      or(
        and(
          eq(friendships.requesterEmail, userEmail),
          eq(friendships.receiverEmail, friendEmail)
        ),
        and(
          eq(friendships.requesterEmail, friendEmail),
          eq(friendships.receiverEmail, userEmail)
        )
      )
    )
    .returning();

  if (deleted.length === 0) {
    return Response.json(
      { error: "Friendship not found" },
      { status: 404 }
    );
  }

  return Response.json({
    message: "Friend removed successfully",
  });
}


// 👉 Also remove from battle room automatically

// When friend removed:

// await db.delete(battleRoomMembers)
//   .where(eq(battleRoomMembers.userEmail, friendEmail));
