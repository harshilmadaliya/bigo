"use client";
// import { addIntoDB, addTodo } from "@/actions/testActions";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";

type FatchData = {
  id : number,
  name : string,
  age : number,
  email : string,
  todos : TodosData[]
}

type TodosData = {
  title : string,
  id : number
}

const TempComp = ({ data ,loginUserId}: any) => {
  //const userId = loginUserId;
  const [loding, setLoding] = useState(true);
  const {data : session} = useSession()

  const [fatchData, setFatchData] = useState(data)
  // console.log(session)

  const [msg, setMsg] = useState("");
  const [userData, setUserData] = useState({
    name: "",
    age: "",
    email: "",
  });
  const [todo, setTodo] = useState("")


  const onchange = (e: any) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setTodo(e.target.value);
  };

  const submitForm = async (e: any) => {
    e.preventDefault();
    const user = {
      name: userData.name,
      age: Number(userData.age),
      email: userData.email,
    };

    // const msg = await addIntoDB(user);

    // setMsg(msg.Message)
    setUserData({
      name: "",
      age: "",
      email: "",
    });
  };

  const submitTodo = async (e : any) =>{
    // console.log(lo)
    e.preventDefault()
    // addTodo({title  : todo , userId : loginUserId});
    const newTodo = {title : todo , id : loginUserId}
    setFatchData((prev :any) => [
      {
        ...prev[0],
        todos : [...prev[0].todos , newTodo ]
      }
    ])
    // setFatchData({...fatchData , todos : [...fatchData.todos , {title : todo , id : loginUserId}] })

  }

  useEffect(() => {
   setLoding(false);
  }, [])
  

  if(loding){
    return <div>Loding...</div>
  }

  return (
    <div>
      {fatchData.map((item: any, index: number) => (
        <div key={index}>
          <div>
            {item.id} - {item.name}
          </div>
          <div>
            {item.age} - {item.image}
          </div>
          <div>
            {item.todos.map((todoItem:any , index : number) => (
              <div key={index}>
                {todoItem.title}
              </div>
            ))}
          </div>
        </div>
      ))}

      <hr />

      <div>
        User
        <form onSubmit={submitForm}>
          <div>
            <label htmlFor="name">name </label>
            <input
            suppressHydrationWarning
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

          To DO
         <form onSubmit={submitTodo}>
          <div>
            <label htmlFor="todo">todo </label>
            <input
              type="text"
              name="todo"
              id="todo"
              value={todo}
              onChange={onchange}
            />
          </div>
          
          <button type="submit">Submit Todo</button>
        </form>
        
        <div>{msg}</div>
      </div>
    </div>
  );
};

export default TempComp;
