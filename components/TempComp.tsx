"use client";
import { addIntoDB } from "@/actions/testActions";
import React, { useState } from "react";

const TempComp = ({ data }: any) => {

    const [msg, setMsg] = useState("");
  const [userData, setUserData] = useState({
    name: "",
    age: "",
    email: "",
  });
  const onchange = (e: any) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const submitForm = async (e: any) => {
    e.preventDefault();
    const user = {
      name: userData.name,
      age: Number(userData.age),
      email: userData.email,
    };
    const msg = await addIntoDB(user);
    setMsg(msg.Message)
    setUserData({
      name: "",
      age: "",
      email: "",
    });
  };

  return (
    <div>
      {data.map((item: any, index: number) => (
        <div key={index}>
          <div>
            {item.id} - {item.name}
          </div>
          <div>
            {item.age} - {item.email}
          </div>
        </div>
      ))}

      <div>
        <form onSubmit={submitForm}>
          <div>
            <label htmlFor="name">name </label>
            <input
              type="text"
              name="name"
              id="name"
              value={userData.name}
              onChange={onchange}
            />
          </div>
          <div>
            <label htmlFor="age">age</label>
            <input
              type="number"
              name="age"
              id="age"
              value={userData.age}
              onChange={onchange}
            />
          </div>
          <div>
            <label htmlFor="email">email</label>
            <input
              type="text"
              name="email"
              id="email"
              value={userData.email}
              onChange={onchange}
            />
          </div>
          <button type="submit">Submit</button>
        </form>
        <div>{msg}</div>
      </div>
    </div>
  );
};

export default TempComp;
