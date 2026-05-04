"use client";
import { getFriendshipStatus } from "@/actions/friendService";
import axios from "axios";
import React, { useEffect, useState } from "react";

type PageProps = {
  currentUserEmail: string;
  friendEmail: string;
};

const GetUserFriendRelactionshipStatus = ({
  currentUserEmail,
  friendEmail,
}: PageProps) => {
  const [status, setStatus] = useState("");
  const fetchUsers = async () => {
    const status = await getFriendshipStatus(currentUserEmail, friendEmail);
    setStatus(status);
  };

  useEffect(() => {
    fetchUsers();
  }, [status]);
  return <div>GetUserFriendRelactionshipStatus = {status}</div>;
};

export default GetUserFriendRelactionshipStatus;
