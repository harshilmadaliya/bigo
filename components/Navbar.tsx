"use client";
import { useTheme } from "@/context/ThemeProvider";
import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

//icons
import { MdOutlineDarkMode } from "react-icons/md";
import { MdOutlineLightMode } from "react-icons/md";

const navItems = [
  { lable: "Profile", link: "/profile" },
  { lable: "Contest", link: "/contest" },
  { lable: "Work space", link: "/workspace" },
  { lable: "Friends", link: "/friends" },
];

const Navbar = () => {
  //const {theme , toggleTheme} = useTheme();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  // console.log(session);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="">
      <div className="flex justify-between p-4 ">
        <div>Logo</div>

        <div className="flex">
          {navItems.map((items, index) => (
            <li className="mx-2 list-none" key={index}>
              <Link
                className="hover:text-blue-500  transition duration-200"
                href={items.link}
              >
                {items.lable}
              </Link>
            </li>
          ))}
        </div>

        <div className="flex">
          <div className="flex justify-center px-2">
            <button
              suppressHydrationWarning
              onClick={toggleTheme}
              className="hover:cursor-pointer "
            >
              {theme == "light" ? (
                <MdOutlineDarkMode size={22} className="hover:text-blue-500 shadow-blue-500 transition-all duration-200"/>
              ) : (
                <MdOutlineLightMode size={22} className="hover:text-amber-400 shadow-amber-500  transition-all"/>
              )}
            </button>
          </div>

          <div className="px-2 my-auto">
            {!session ? <button onClick={() => signIn()}>Login</button> : <p>{session?.user?.email}</p>}
          </div>
          <div>
            {session ? <button onClick={() => signOut()}>Log Out</button> : ""}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
