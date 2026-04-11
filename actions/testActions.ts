// "use server";

// import {db} from "@/db/index";
// import { todos, registeredUserTable } from "@/db/schema";
// import { User } from "@/types/userTypes";
// import { eq } from "drizzle-orm";

// export const getData = async (useId : any) => {
//   // console.log(useId)
//   const data = await db.query.registeredUserTable.findMany({
//     where : (registeredUserTable , {eq}) => eq(registeredUserTable.id , useId),
//     with : {
//       todos : true
//     }
//   });
//   // console.log(data)
//   return data;
// };

// export const addIntoDB = async ({ name, age, email }: User) => {
//   // const use = {
//   //     id : id,
//   //     name : name,
//   //     age : age,
//   //     email : email
//   // }
//   try {
//     await db.insert(registeredUserTable).values({
//       name: name as string,
//       userId : 'abc',
//       email: email as string,
//       imageUrl : 'nothig'
//     });
//     return {'Message' : 'You Are Added in DB'}
//   } catch (error) {
//     return {'Message' : 'Already Exist Email.. Try Different Email!'}
//   }
// };



// export const addTodo = async ({title , userId} : any) => {
//   await db.insert(todos).values({
//     title : title as string,
//     userId : userId as number
//   })

// }
