"use client";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import React, { useEffect, useState } from "react";

const page = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <div className="min-h-screen bg-zinc-50 text-black dark:bg-zinc-950/95 dark:text-white transition-colors duration-200">
        <div className="px-2 fixed top-0 w-full z-50 bg-white/5 backdrop-blur-md shadow-2xs dark:text-white text-black">
          <Navbar />
        </div>

        <div className="h-screen flex items-center justify-center transition-colors duration-200">
          <h1 className="text-black dark:text-white text-3xl">
            DARK MODE TEST
          </h1>
        </div>

        <div>
          <div className="px-2 w-full z-50 bg-white/5 backdrop-blur-md border dark:text-white text-black ">
            <Footer />
          </div>
        </div>

        
      </div>
    </>
  );
};

export default page;
