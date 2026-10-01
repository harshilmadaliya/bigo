import { db } from "@/db";
import { contactUsMessages } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, category, msg } = body;

    await db.insert(contactUsMessages).values({
      name: name,
      email: email,
      category: category,
      msg: msg,
    });

    return NextResponse.json(
      { success: true, message: "Message delever" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
