"use client";
import { useTheme } from "@/context/ThemeProvider";
import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { FiMenu, FiX } from "react-icons/fi";

const navItems = [
  { label: "Profile", link: "/profile" },
  { label: "Contest", link: "/contest" },
  { label: "Workspace", link: "/workspace" },
  { label: "Friends", link: "/friends" },
];

const Navbar = () => {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <nav className="w-full">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <Link
          href="/"
          className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent"
        >
          DSA Tracker
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item, index) => (
            <Link
              key={index}
              href={item.link}
              className="px-3 py-2 text-sm font-medium rounded-xl text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-all duration-200"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            suppressHydrationWarning
            onClick={toggleTheme}
            className="p-2 rounded-xl hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-all duration-200 cursor-pointer"
          >
            {theme == "light" ? (
              <MdOutlineDarkMode size={20} className="text-zinc-600" />
            ) : (
              <MdOutlineLightMode size={20} className="text-amber-400" />
            )}
          </button>

          {session ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-[120px]">
                {session.user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm px-3 py-1.5 rounded-xl bg-zinc-200/60 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300/60 dark:hover:bg-zinc-700/60 transition-all duration-200 cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => signIn("google")}
              className="text-sm px-4 py-1.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-medium shadow-[var(--shadow-sm)] transition-colors duration-200 cursor-pointer hover:bg-[var(--btn-primary-hover)] hover:shadow-[var(--shadow-md)] active:bg-[var(--btn-primary-active)] active:shadow-[var(--shadow-sm)]"
            >
              Login
            </button>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-all duration-200 cursor-pointer"
          >
            {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item, index) => (
              <Link
                key={index}
                href={item.link}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 text-sm font-medium rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-all duration-200"
              >
                {item.label}
              </Link>
            ))}
            {session && (
              <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80">
                <p className="px-3 py-1 text-xs text-zinc-400 truncate">
                  {session.user?.email}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
