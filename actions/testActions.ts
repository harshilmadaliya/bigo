"use server";

import db from "@/db/index";
import { usersTable } from "@/db/schema";
import { User } from "@/types/userTypes";

export const getData = async () => {
  const data = await db.select().from(usersTable);
  return data;
};

export const addIntoDB = async ({ name, age, email }: User) => {
  // const use = {
  //     id : id,
  //     name : name,
  //     age : age,
  //     email : email
  // }
  try {
    await db.insert(usersTable).values({
      name: name as string,
      age: age as number,
      email: email as string,
    });
    return {'Message' : 'You Are Added in DB'}
  } catch (error) {
    return {'Message' : 'Already Exist Email.. Try Different Email!'}
  }
};
