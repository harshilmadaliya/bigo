"use client";

import UserRelactionCard from "@/components/UserRelactionCard";
import { UserFriendsTypes } from "@/types/UserFriendsTypes";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type FrindType = {
  users : UserFriendsTypes[]
}

export default function FriendsPage() {
  const [users, setUsers] = useState([] as UserFriendsTypes[]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("username");

  const {data : session , status}  = useSession()

 

  const fetchUsers = async () => {
    const res = await axios.get(
      `/api/users/discover?search=${search}&mode=${mode}&currentUser=${session?.user?.email}`
    );
    const data = await res.data as FrindType
    // console.log(data.users)
    setUsers(data.users);
  };

  useEffect(() => {
    fetchUsers();
  }, [status]);

   if(status == "loading"){
    return <div>Lodingggg..</div>
  }

  // if(status == "unauthenticated"){
  //   return <div>Pls Loginnn</div>
  // }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Find Friends</h1>

      {/* 🔍 Search */}
      <div className="flex gap-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="username">Username</option>
          <option value="institute">Institute</option>
        </select>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="border p-2 flex-1 rounded"
        />

        <button
          onClick={fetchUsers}
          className="bg-black text-white px-4 rounded"
        >
          Search
        </button>
      </div>

      {/* 👥 Users */}
      <div className="grid gap-3">
        {users.map((user: UserFriendsTypes) => (
          <UserRelactionCard key={user.email} user={user} myEmail={session?.user?.email} />
        ))}
      </div>
    </div>
  );
}