import { db } from "@/db/index";
import { registeredUsers, userDetails } from "@/db/schema";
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

  // Seed the profile row on first login. Without this, user_details is only ever
  // created by "Save Changes" on the edit page, so anyone who signed in and went
  // straight to their profile rendered as a literal "User" with a "U" avatar —
  // getUserDetails returns null and the profile page spreads that into an empty
  // object, silently dropping the name and photo the OAuth provider supplied.
  //
  // onConflictDoNothing keeps this strictly first-login: reaching this handler
  // already means registered_users had no row for the email, and if a
  // user_details row exists anyway we leave it alone rather than reverting a name
  // the user has since customised.
  //
  // Both writes go in one db.batch() — a single Postgres transaction — because
  // user_details.email is an FK to registered_users.email, so the ordering has to
  // hold, and because a half-finished signup (registered_users row but no
  // user_details row) is exactly the broken state this insert exists to prevent.
  // db.transaction() is unavailable here: the neon-http driver throws on it.
  await db.batch([
    db.insert(registeredUsers).values({
      name: name as string,
      email: email as string,
      imageUrl: image as string,
      userId: userId as string
    }),

    db
      .insert(userDetails)
      .values({
        email: email as string,
        name: name as string,
        imageUrl: image as string,
      })
      .onConflictDoNothing({ target: userDetails.email }),
  ]);

  return NextResponse.json({ success: true })
}
