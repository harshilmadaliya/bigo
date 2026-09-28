"use client";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import UserIdGuard from "@/components/UserIdGuard";
import ThemeProvider, { useTheme } from "@/context/ThemeProvider";
import { SessionProvider } from "next-auth/react";

const MainLayout = ({ children }: any) => {
  return (
    <>
      <ThemeProvider>
        <SessionProvider>
          <div
            className="transition-colors duration-300"
            style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
          >
            <div
              className="sticky top-0 w-full z-50"
              style={{
                // backgroundColor:
                //   "color-mix(in srgb, var(--panel) 70%, transparent)",
                backdropFilter: "blur(12px)",
                // borderBottom: "1px solid var(--border-soft)",
              }}
            >
              <Navbar />
            </div>
            <UserIdGuard>
              <div className="min-h-screen">{children}</div>
            </UserIdGuard>
            <div
              // style={{
              //   borderTop: "1px solid var(--border-soft)",
              //   backgroundColor:
              //     "color-mix(in srgb, var(--panel) 50%, transparent)",
              // }}
            >
              <Footer />
            </div>
          </div>
        </SessionProvider>
      </ThemeProvider>
    </>
  );
};

export default MainLayout;
