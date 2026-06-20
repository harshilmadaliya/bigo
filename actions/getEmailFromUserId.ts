"use server";
import { db } from "@/db/index";
import { registeredUsers } from "@/db/schema";
import { eq } from "drizzle-orm";

export const getEmailByUserId = async (useId: any) => {
  // console.log(useId)
  const user = await db
    .select()
    .from(registeredUsers)
    .where(eq(registeredUsers.userId, useId))
    .limit(1);

  return ({email : user[0]?.email , createdAt : user[0]?.createdAt});
};
