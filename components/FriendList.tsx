"use client";

import { useEffect, useState } from "react";

export default function FriendList({ email }: any) {
  const [friends, setFriends] = useState([]);

  const fetchFriends = async () => {
    const res = await fetch(`/api/friends/list?email=${email}`);
    const data = await res.json();
    setFriends(data.friends);
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  const removeFriend = async (friendEmail: string) => {
    await fetch("/api/friends/remove", {
      method: "DELETE",
      body: JSON.stringify({
        userEmail: email,
        friendEmail,
      }),
    });

    fetchFriends();
  };

  return (
    <div className="border p-4 rounded-xl">
      <h2 className="font-semibold mb-2">Your Friends</h2>

      {friends.length === 0 && <p>No friends yet</p>}

      {friends.map((f: any) => (
        <div
          key={f.email}
          className="flex justify-between items-center border p-2 rounded mb-2"
        >
          <div>
            <p>{f.name}</p>
            <p className="text-sm text-gray-500">{f.userId}</p>
          </div>

          <div className="flex gap-2">
            <button className="bg-purple-500 text-white px-3 rounded">
              View
            </button>

            <button
              onClick={() => removeFriend(f.email)}
              className="bg-red-500 text-white px-3 rounded"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}