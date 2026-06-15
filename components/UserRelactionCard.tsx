"use client";
import { acceptRequest, makeRequest } from "@/actions/friendService";
import Link from "next/link";
import React from "react";

const UserRelactionCard = ({ user, myEmail }: any) => {
  const sendRequest = async (fromEmail: string, toEmail: string) => {
    await makeRequest(fromEmail, toEmail);
    alert("Request sent");
  };

  const acceptFriendRequest = async (currentUserEmail : string, requestSenderEmail : string) => {
    try {
      await acceptRequest(currentUserEmail , requestSenderEmail);
      alert("Request accepted");
    } catch (error) {
      alert("Error In Request accepted");
    }
  };
  // console.log("In User Card : " + user.id)

  return (
    <div className="flex justify-between items-center border p-3 rounded-xl">
      <div>
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-gray-500">{user.userId}</p>
        <p className="text-xs">{user.college}</p>
      </div>

      {myEmail ? <div><Link href={`/friends/${user.userId}`}>View Profile</Link></div> : <div><Link href={`/profile/${user.userId}`}>View Profile</Link></div>}

      {/* 🔥 STATUS BUTTON */}
      {myEmail && <div>
        {user.status === "none" && (
          <button
            onClick={() => sendRequest(myEmail, user.email)}
            className="bg-blue-500 text-white px-3 rounded"
          >
            Add Friend
          </button>
        )}

        {user.status === "pending_sent" && (
          <button className="bg-gray-400 px-3 rounded" disabled>
            Requested
          </button>
        )}

        {user.status === "pending_received" && (
          <button
            onClick={() => acceptFriendRequest(myEmail , user.email)}
            className="bg-yellow-500 px-3 rounded"
          >
            Accept
          </button>
        )}

        {user.status === "accepted" && (
          <button className="bg-green-500 px-3 rounded">Friends</button>
        )}
      </div>}
    </div>
  );
};

export default UserRelactionCard;
