// POST
import { db } from "@/db";
import { friendships } from "@/db/schema";
import { eq, and, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    

  const { fromEmail, toEmail } = await req.json();

  if (!fromEmail || !toEmail) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (fromEmail === toEmail) {
    return NextResponse.json({ error: "Cannot add yourself" }, { status: 400 });
  }

  // ❗ Check existing relationship both directions
  const existing = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(
          eq(friendships.requesterEmail, fromEmail),
          eq(friendships.receiverEmail, toEmail)
        ),
        and(
          eq(friendships.requesterEmail, toEmail),
          eq(friendships.receiverEmail, fromEmail)
        )
      )
    );

  if (existing.length > 0) {
    return Response.json(
      { error: "Request already exists or already friends" },
      { status: 400 }
    );
  }

  await db.insert(friendships).values({
    requesterEmail: fromEmail,
    receiverEmail: toEmail,
    status: "pending",
  });

  return NextResponse.json({ message: "Request sent" });
    } catch (error) {
    return NextResponse.json({message : "Request Can't Sent Pls Try Again.."} , {status:500})
  }
}
