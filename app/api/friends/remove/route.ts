// DELETE
import { removeFriend } from "@/actions/friendService";

export async function DELETE(req: Request) {
  const { userEmail, friendEmail } = await req.json();

  if (!userEmail || !friendEmail) {
    return Response.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (userEmail === friendEmail) {
    return Response.json(
      { error: "Invalid operation" },
      { status: 400 }
    );
  }

  // ❗ Removes friendship in both directions + auto-removes both users
  // from each other's battle rooms (handled inside removeFriend)
  const deleted = await removeFriend(userEmail, friendEmail);

  if (!deleted || deleted.length === 0) {
    return Response.json(
      { error: "Friendship not found" },
      { status: 404 }
    );
  }

  return Response.json({
    message: "Friend removed successfully",
  });
}
