
import ThemeProvider, { useTheme } from "@/context/ThemeProvider";
import React, { useEffect } from "react";

const MainLayout = ({ children }: any) => {
     
  return (
    <>
      <ThemeProvider >{children}</ThemeProvider>
    </>
  );
};

export default MainLayout;
