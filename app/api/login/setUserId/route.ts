import { db } from "@/db/index";
import { registeredUsers } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
// import registeredUserTable from "@/db/schema";

export async function POST(req: NextRequest) {
  const { userId, email , name , image} = await req.json();

  if(!userId){
    return NextResponse.json({message : "Enter All Fields"})
  }

  if(!email || !name || !image){
    return NextResponse.json({message : "Login again..."})
  }

    await db.insert(registeredUsers).values({
          name: name as string,
          email: email as string,
          imageUrl: image as string,
          userId: userId as string
        });

  return NextResponse.json({ success: true })
}
