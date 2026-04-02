'use client'
import ThemeProvider, { useTheme } from "@/context/ThemeProvider";
import { SessionProvider } from "next-auth/react";

const MainLayout = ({ children }: any) => {
     
  return (
    <>
      <ThemeProvider >
        <SessionProvider >
          {children}
        </SessionProvider>
        </ThemeProvider>
    </>
  );
};

export default MainLayout;
