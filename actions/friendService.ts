"use server";
import { db } from "@/db/index";
import { friendships } from "@/db/schema";
import { registeredUsers } from "@/db/schema";
import { battleRooms, battleRoomMembers } from "@/db/schema";
import { and, or, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getFriendshipStatus(
  currentUser: string,
  targetUser: string,
): Promise<"accepted" | "pending_sent" | "pending_received" | "none"> {
  const result = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(
          eq(friendships.requesterEmail, currentUser),
          eq(friendships.receiverEmail, targetUser),
        ),
        and(
          eq(friendships.requesterEmail, targetUser),
          eq(friendships.receiverEmail, currentUser),
        ),
      ),
    )
    .limit(1);

  if (result.length === 0) return "none";

  const rel = result[0];

  if (rel.status === "accepted") return "accepted";

  if (rel.status === "pending") {
    if (rel.requesterEmail === currentUser) {
      return "pending_sent";
    } else {
      return "pending_received";
    }
  }

  return "none";
}

export async function getAllFriends(currentUser: string) {
  const result = await db
    .select({
      id: friendships.id,
      requester: friendships.requesterEmail,
      receiver: friendships.receiverEmail,

      email: registeredUsers.email,
      name: registeredUsers.name,
      userId: registeredUsers.userId,
      image: registeredUsers.imageUrl,
    })
    .from(friendships)
    .leftJoin(
      registeredUsers,
      or(
        eq(friendships.requesterEmail, registeredUsers.email),
        eq(friendships.receiverEmail, registeredUsers.email),
      ),
    )
    .where(
      and(
        or(
          eq(friendships.requesterEmail, currentUser),
          eq(friendships.receiverEmail, currentUser),
        ),
        eq(friendships.status, "accepted"),
      ),
    );

  // 🧠 clean output → return only "other user"
  const friends = result
    .filter((row) => row.email !== currentUser)
    .map((row) => {
     
      return {
        email: row.email,
        name: row.name,
        userId: row.userId,
        image: row.image,
      };
    })
    .filter(Boolean);

  return friends;
}

export async function getPendingRequests(currentUser: string) {
  const result = await db
    .select({
      id: friendships.id,
      fromEmail: friendships.requesterEmail,

      name: registeredUsers.name,
      userId: registeredUsers.userId,
      image: registeredUsers.imageUrl,
    })
    .from(friendships)
    .leftJoin(
      registeredUsers,
      eq(friendships.requesterEmail, registeredUsers.email),
    )
    .where(
      and(
        eq(friendships.receiverEmail, currentUser),
        eq(friendships.status, "pending"),
      ),
    );

  return result;
}

export async function getSentRequests(currentUser: string) {
  const result = await db
    .select({
      id: friendships.id,
      toEmail: friendships.receiverEmail,

      name: registeredUsers.name,
      userId: registeredUsers.userId,
      image: registeredUsers.imageUrl,
    })
    .from(friendships)
    .leftJoin(
      registeredUsers,
      eq(friendships.receiverEmail, registeredUsers.email),
    )
    .where(
      and(
        eq(friendships.requesterEmail, currentUser),
        eq(friendships.status, "pending"),
      ),
    );

  return result;
}

// Neww Thingsss...
export async function makeRequest(fromEmail: string, toEmail: string) {
  const existing = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(
          eq(friendships.requesterEmail, fromEmail),
          eq(friendships.receiverEmail, toEmail),
        ),
        and(
          eq(friendships.requesterEmail, toEmail),
          eq(friendships.receiverEmail, fromEmail),
        ),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    return;
  }
  await db.insert(friendships).values({
    requesterEmail: fromEmail,
    receiverEmail: toEmail,
    status: "pending",
  });
}

export async function acceptRequest(
  currentUserEmail: string,
  requestSenderEmail: string,
) {
  await db
    .update(friendships)
    .set({ status: "accepted" })
    .where(
      and(
        eq(friendships.requesterEmail, requestSenderEmail),
        eq(friendships.receiverEmail, currentUserEmail),
        eq(friendships.status, "pending"),
      ),
    );
}

export async function rejectRequest(currentUser: string, senderEmail: string) {
  // await db
  //   .update(friendships)
  //   .set({ status: "rejected" })
  //   .where(
  //     and(
  //       eq(friendships.requesterEmail, senderEmail),
  //       eq(friendships.receiverEmail, currentUser),
  //       eq(friendships.status, "pending")
  //     )
  //   );

  await removeFriend(currentUser, senderEmail);
}

export async function cancelRequest(currentUser: string, toEmail: string) {
  await db
    .delete(friendships)
    .where(
      and(
        eq(friendships.requesterEmail, currentUser),
        eq(friendships.receiverEmail, toEmail),
        eq(friendships.status, "pending"),
      ),
    );
}

// remove that friend that already friend
export async function removeFriend(currentUserEmail: string, friendEmail: string) {
  const deleted = await db
    .delete(friendships)
    .where(
      or(
        and(
          eq(friendships.requesterEmail, currentUserEmail),
          eq(friendships.receiverEmail, friendEmail),
        ),
        and(
          eq(friendships.requesterEmail, friendEmail),
          eq(friendships.receiverEmail, currentUserEmail),
        ),
      ),
    )
    .returning();

  if (deleted.length > 0) {
    // 🔥 friendship gone → auto-remove both users from each other's battle rooms
    await db
      .delete(battleRoomMembers)
      .where(
        or(
          and(
            eq(battleRoomMembers.userEmail, currentUserEmail),
            inArray(
              battleRoomMembers.roomId,
              db
                .select({ id: battleRooms.id })
                .from(battleRooms)
                .where(eq(battleRooms.ownerEmail, friendEmail)),
            ),
          ),
          and(
            eq(battleRoomMembers.userEmail, friendEmail),
            inArray(
              battleRoomMembers.roomId,
              db
                .select({ id: battleRooms.id })
                .from(battleRooms)
                .where(eq(battleRooms.ownerEmail, currentUserEmail)),
            ),
          ),
        ),
      );

    revalidatePath("/workspace");
  }

  return deleted;
}
