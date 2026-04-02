"use server";

import {db} from "@/db/index";
import { todos, usersTable } from "@/db/schema";
import { User } from "@/types/userTypes";
import { eq } from "drizzle-orm";

export const getData = async (useId : any) => {
  // console.log(useId)
  const data = await db.query.usersTable.findMany({
    where : (usersTable , {eq}) => eq(usersTable.id , useId),
    with : {
      todos : true
    }
  });
  // console.log(data)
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



export const addTodo = async ({title , userId} : any) => {
  await db.insert(todos).values({
    title : title as string,
    userId : userId as number
  })

}
