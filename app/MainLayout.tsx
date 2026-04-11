"use client";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ThemeProvider, { useTheme } from "@/context/ThemeProvider";
import { SessionProvider } from "next-auth/react";

const MainLayout = ({ children }: any) => {
  return (
    <>
      <ThemeProvider>
        <SessionProvider>
          <div className="dark:bg-[#262624] bg-zinc-100 dark:text-zinc-100 text-zinc-900">

          <div className="px-2 sticky top-0 w-full z-50 bg-white/5 backdrop-blur-md shadow-2xs dark:text-white text-black">
            <Navbar />
          </div>
          <div className="min-h-screen mt-auto">{children}</div>
          <div className="px-2 w-full z-50 bg-white/5 backdrop-blur-md shadow-inner dark:text-white text-black ">
            <Footer />
          </div>
          </div>
        </SessionProvider>
      </ThemeProvider>
    </>
  );
};

export default MainLayout;
