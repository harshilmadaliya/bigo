"use server";

import { db } from "@/db/index";
import { battleRooms, battleRoomMembers, registeredUsers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getAllFriends } from "./friendService";

export async function getOrCreateRoom(ownerEmail: string) {
  let room = await db.query.battleRooms.findFirst({
    where: (fields, { eq }) => eq(fields.ownerEmail, ownerEmail),
  });

  if (!room) {
    const [newRoom] = await db
      .insert(battleRooms)
      .values({ ownerEmail })
      .returning();
    room = newRoom;
  }

  return room;
}

export async function getRoomMembers(roomId: number) {
  const members = await db
    .select({
      email: battleRoomMembers.userEmail,
      userId: registeredUsers.userId,
      name: registeredUsers.name,
      image: registeredUsers.imageUrl,
      joinedAt: battleRoomMembers.joinedAt,
    })
    .from(battleRoomMembers)
    .innerJoin(
      registeredUsers,
      eq(battleRoomMembers.userEmail, registeredUsers.email)
    )
    .where(eq(battleRoomMembers.roomId, roomId));

  return members.filter((m) => m.userId !== null) as {
    email: string;
    userId: string;
    name: string | null;
    image: string | null;
    joinedAt: Date | null;
  }[];
}

export async function addFriendToRoom(
  ownerEmail: string,
  friendEmail: string
) {
  const room = await getOrCreateRoom(ownerEmail);

  const existing = await db
    .select()
    .from(battleRoomMembers)
    .where(eq(battleRoomMembers.roomId, room.id));

  if (existing.length >= 4) {
    throw new Error("Maximum 4 friends allowed in workspace");
  }

  const alreadyMember = existing.find((m) => m.userEmail === friendEmail);
  if (alreadyMember) {
    throw new Error("Friend is already in the workspace");
  }

  await db.insert(battleRoomMembers).values({
    roomId: room.id,
    userEmail: friendEmail,
  });
}

export async function removeFriendFromRoom(
  ownerEmail: string,
  friendEmail: string
) {
  const room = await getOrCreateRoom(ownerEmail);

  await db
    .delete(battleRoomMembers)
    .where(
      and(
        eq(battleRoomMembers.roomId, room.id),
        eq(battleRoomMembers.userEmail, friendEmail)
      )
    );
}

export async function getEligibleFriends(ownerEmail: string) {
  const friends = await getAllFriends(ownerEmail);

  const room = await db.query.battleRooms.findFirst({
    where: (fields, { eq }) => eq(fields.ownerEmail, ownerEmail),
  });

  if (!room) return friends;

  const members = await db
    .select()
    .from(battleRoomMembers)
    .where(eq(battleRoomMembers.roomId, room.id));

  const memberEmails = new Set(members.map((m) => m.userEmail));
   
  return friends.filter((f) => f !== null && !memberEmails.has(f.email));
}
