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
          <div className="bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
            <div className="sticky top-0 w-full z-50 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl border-b border-zinc-200/50 dark:border-zinc-800/50">
              <Navbar />
            </div>
            <div className="min-h-screen">{children}</div>
            <div className="border-t border-zinc-200/50 dark:border-zinc-800/50 bg-white/50 dark:bg-zinc-950/50">
              <Footer />
            </div>
          </div>
        </SessionProvider>
      </ThemeProvider>
    </>
  );
};

export default MainLayout;
